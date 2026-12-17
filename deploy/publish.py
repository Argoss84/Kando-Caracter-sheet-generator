"""Deploy a versioned update to the private GenericGN Passenger root over explicit FTPS."""

import hashlib
import json
import os
import re
import ssl
import sys
import time
from contextlib import contextmanager, suppress
from ftplib import FTP_TLS, all_errors, error_perm
from http.client import HTTPSConnection, HTTPException
from io import BytesIO
from pathlib import Path
from uuid import uuid4

DOMAIN = "genericgn.elysium-expertise.com"
CREDENTIALS = ("O2SWITCH_FTPS_HOST", "O2SWITCH_FTPS_USER", "O2SWITCH_FTPS_PASSWORD")


class DeploymentError(Exception):
    """Only fixed, non-sensitive diagnostic messages may reach the CI logs."""


def ftps_context():
    context = ssl.create_default_context()
    # o2switch may omit intermediates. Still require a path to a system root.
    context.verify_flags &= ~ssl.VERIFY_X509_PARTIAL_CHAIN
    context.load_verify_locations(cafile=Path(__file__).with_name("letsencrypt-ftps-chain.pem"))
    return context


@contextmanager
def connection():
    host, user, password = (os.environ[key] for key in CREDENTIALS)
    with FTP_TLS(context=ftps_context(), timeout=45) as ftp:
        ftp.connect(host, 21)
        ftp.login(user, password, secure=True)
        ftp.prot_p()
        ftp.cwd("/")
        yield ftp


def read_limited(ftp, path, limit):
    data = bytearray()

    def append(block):
        if len(data) + len(block) > limit:
            raise DeploymentError("Fichier distant trop volumineux.")
        data.extend(block)

    ftp.retrbinary("RETR " + path, append)
    return bytes(data)


def preflight(ftp):
    settings = json.loads(read_limited(ftp, "/runtime/settings.json", 65536))
    if settings.get("WEB_ORIGIN") != "https://" + DOMAIN:
        raise DeploymentError("La racine FTPS ne correspond pas à GenericGN.")
    ftp.voidcmd("TYPE I")
    for path in ("/.access-key", "/.refresh-key"):
        if not ftp.size(path):
            raise DeploymentError("Clé serveur absente.")
    previous = read_limited(ftp, "/app.js", 1024 * 1024)
    if not previous:
        raise DeploymentError("Point d’entrée Passenger absent.")
    return previous


def upload(ftp, path, stream, size):
    temporary = path + ".deploy-" + uuid4().hex + ".tmp"
    try:
        ftp.storbinary("STOR " + temporary, stream, blocksize=65536)
        if ftp.size(temporary) != size:
            raise DeploymentError("Transfert FTPS incomplet.")
        ftp.rename(temporary, path)
    except Exception:
        with suppress(*all_errors):
            ftp.delete(temporary)
        raise


def restart(ftp):
    upload(ftp, "/tmp/restart.txt", BytesIO(b"restart\n"), 8)


def check_https(path, sha):
    server = HTTPSConnection(DOMAIN, timeout=20)
    try:
        server.request("GET", path, headers={"User-Agent": "GenericGN-CI/1.0", "Cache-Control": "no-cache"})
        response = server.getresponse()
        if path == "/invitation":
            return response.status == 200 and response.getheader("X-GenericGN-Release") == sha
        return response.status == 403 and json.loads(response.read(4096)) == {
            "error": "INVITATION_REQUIRED"
        }
    finally:
        server.close()


def verify_site(sha):
    # Passenger restarts on a request. Space checks to avoid o2switch rate limits.
    for delay in (5, 10, 20, 30, 45):
        time.sleep(delay)
        try:
            if check_https("/invitation", sha):
                time.sleep(5)
                if check_https("/api/v1/health", sha):
                    return
        except (OSError, HTTPException, ValueError):
            pass
    raise DeploymentError("Échec des contrôles HTTPS.")


def publish(root, sha):
    archive = root / "release.tar.gz"
    entry = root / "app.js"
    if not re.fullmatch("[0-9a-f]{40}", sha) or any(
        p.is_symlink() or not p.is_file() or not p.stat().st_size for p in (entry, archive)
    ):
        raise DeploymentError("Version ou fichiers de livraison invalides.")
    app = entry.read_bytes()
    digest = hashlib.sha256()
    with archive.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    if sha.encode() not in app or digest.hexdigest().encode() not in app:
        raise DeploymentError("Le lanceur ne correspond pas à la version et à l’archive.")

    replacing = False
    try:
        with connection() as ftp:
            previous = preflight(ftp)
            try:
                ftp.cwd("/tmp")
            except error_perm as error:
                if not str(error).startswith("550"):
                    raise
                ftp.mkd("/tmp")
            ftp.cwd("/")
            with archive.open("rb") as stream:
                upload(ftp, f"/release-{sha}.tar.gz", stream, archive.stat().st_size)
            # Even an interrupted RNTO may have succeeded on the server.
            replacing = True
            upload(ftp, "/app.js", BytesIO(app), len(app))
            restart(ftp)
        verify_site(sha)
    except Exception:
        if not replacing:
            raise
        try:
            with connection() as ftp:
                current = preflight(ftp)
                if current == app:
                    upload(ftp, "/app.js", BytesIO(previous), len(previous))
                    restart(ftp)
                elif current != previous:
                    raise DeploymentError("Version concurrente.")
        except Exception:
            raise DeploymentError("Échec de livraison et de restauration. Vérifier Passenger.") from None
        raise DeploymentError("Livraison interrompue. Le lanceur précédent est en place.") from None


if __name__ == "__main__":
    if len(sys.argv) != 2 or not all(os.environ.get(key) for key in CREDENTIALS):
        sys.exit("Dossier ou configuration FTPS manquants.")
    try:
        publish(Path(sys.argv[1]), os.environ.get("RELEASE_SHA", ""))
    except DeploymentError as error:
        sys.exit(str(error))
    except Exception:
        # Never log FTP responses, settings, credentials or application contents.
        sys.exit("Livraison impossible. Vérifier le paquet, la connexion FTPS et la racine applicative.")
    print("Mise à jour de GenericGN et protection par invitation vérifiées.")
