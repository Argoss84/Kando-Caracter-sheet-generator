"""Offline checks for the Passenger publisher."""

import hashlib
import ssl
import unittest
from contextlib import ExitStack, nullcontext
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, call, patch

if __package__:
    from . import publish
else:
    import publish


class TransportTests(unittest.TestCase):
    def test_explicit_ftps_requires_valid_certificate_and_protected_data(self):
        env = dict(zip(publish.CREDENTIALS, ["host", "user", "password"]))
        with patch.dict(publish.os.environ, env), patch.object(publish, "FTP_TLS") as client:
            with publish.connection() as ftp:
                self.assertEqual(ftp.method_calls, [
                    call.connect("host", 21), call.login("user", "password", secure=True),
                    call.prot_p(), call.cwd("/"),
                ])
            ctx = client.call_args.kwargs["context"]
            self.assertEqual(ctx.verify_mode, ssl.CERT_REQUIRED)
            self.assertTrue(ctx.check_hostname)
            self.assertFalse(ctx.verify_flags & ssl.VERIFY_X509_PARTIAL_CHAIN)


class PublishTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.sha = "a" * 40
        self.archive = b"release"
        self.app = (self.sha + "\n" + hashlib.sha256(self.archive).hexdigest()).encode()
        (self.root / "app.js").write_bytes(self.app)
        (self.root / "release.tar.gz").write_bytes(self.archive)
        self.files = {
            "/runtime/settings.json": b'{"WEB_ORIGIN":"https://genericgn.elysium-expertise.com"}',
            "/.access-key": b"private",
            "/.refresh-key": b"private",
            "/app.js": b"previous",
        }
        self.ftp = Mock()
        self.ftp.retrbinary.side_effect = lambda cmd, callback: callback(self.files[cmd[5:]])
        self.ftp.size.side_effect = lambda path: len(self.files.get(path, b""))
        self.ftp.storbinary.side_effect = lambda cmd, stream, **kw: self.files.update(
            {cmd[5:]: stream.read()}
        )
        self.ftp.rename.side_effect = lambda src, dst: self.files.update({dst: self.files.pop(src)})
        self.ftp.delete.side_effect = self.files.pop
        stack = ExitStack()
        self.addCleanup(stack.close)
        self.connect = stack.enter_context(
            patch.object(publish, "connection", return_value=nullcontext(self.ftp))
        )
        self.https = stack.enter_context(patch.object(publish, "HTTPSConnection")).return_value
        stack.enter_context(patch.object(publish.time, "sleep"))

    def test_version_and_archive_checked_before_connecting(self):
        for sha in ("../folder", "b" * 40):
            with self.assertRaises(publish.DeploymentError):
                publish.publish(self.root, sha)
        (self.root / "release.tar.gz").write_bytes(b"wrong")
        with self.assertRaises(publish.DeploymentError):
            publish.publish(self.root, self.sha)
        self.connect.assert_not_called()

    def test_wrong_root_or_missing_key_prevents_all_writes(self):
        for path, data in [
            ("/runtime/settings.json", b'{"WEB_ORIGIN":"https://example.org"}'),
            ("/runtime/settings.json", b"x" * 65537),
            ("/.refresh-key", b""),
            ("/.access-key", b""),
            ("/app.js", b""),
        ]:
            with patch.dict(self.files, {path: data}), self.assertRaises(publish.DeploymentError):
                publish.publish(self.root, self.sha)
        self.ftp.storbinary.assert_not_called()
        self.ftp.mkd.assert_not_called()

    def test_atomic_order_and_retries_before_accepting_release(self):
        self.https.getresponse.side_effect = [
            Mock(status=200, **{"getheader.return_value": "old"}),
            Mock(status=200, **{"getheader.return_value": self.sha}),
            Mock(status=403, **{"read.return_value": b'{"error":"INVITATION_REQUIRED"}'}),
        ]
        self.ftp.cwd.side_effect = [publish.error_perm("550 No tmp"), None]
        publish.publish(self.root, self.sha)
        self.ftp.mkd.assert_called_once_with("/tmp")
        archive = f"/release-{self.sha}.tar.gz"
        changes = [c.args for c in self.ftp.rename.call_args_list]
        self.assertEqual([dst for _, dst in changes], [archive, "/app.js", "/tmp/restart.txt"])
        self.assertTrue(all(src.endswith(".tmp") for src, _ in changes))
        self.assertEqual(self.files[archive], self.archive)
        self.assertEqual(self.files["/app.js"], self.app)
        self.assertEqual([c.args[0] for c in self.ftp.retrbinary.call_args_list],
                         ["RETR /runtime/settings.json", "RETR /app.js"])
        self.assertEqual([c.args for c in self.https.request.call_args_list],
                         [("GET", "/invitation")] * 2 + [("GET", "/api/v1/health")])

    def test_failed_transfer_preserves_previous_app_and_cleans_up(self):
        self.ftp.storbinary.side_effect = lambda cmd, stream, **kw: self.files.update({cmd[5:]: b"x"})
        before = self.files.copy()
        with self.assertRaises(publish.DeploymentError):
            publish.publish(self.root, self.sha)
        self.assertEqual(self.files, before)
        self.ftp.rename.assert_not_called()

    def test_unprotected_api_restores_and_restarts_previous_launcher(self):
        self.https.getresponse.return_value = Mock(status=200, **{"getheader.return_value": self.sha})
        with self.assertRaisesRegex(publish.DeploymentError, "précédent"):
            publish.publish(self.root, self.sha)
        self.assertEqual(self.files["/app.js"], b"previous")
        self.assertEqual(self.connect.call_count, 2)
        self.assertEqual([c.args[1] for c in self.ftp.rename.call_args_list[-2:]],
                         ["/app.js", "/tmp/restart.txt"])


if __name__ == "__main__":
    unittest.main()
