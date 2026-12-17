import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const cookieName = '__Host-gninvite';
const lifetime = 7 * 86400;
const invitationPage = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kandorya · Invitation</title>
<style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#33121b;color:#f7ecd5;font:19px/1.6 Georgia,serif}main{max-width:28em;margin:2em;text-align:center}h1{font-weight:normal;color:#e8c585}</style>
<main><h1>Kandorya</h1><p id="msg" role="status">Accès privé. Ouvrez votre lien d’invitation dans ce navigateur pour accéder au site.</p></main>
<script>
const key=location.hash.slice(1);
if(location.protocol!=='https:'){
  location.replace('https://'+location.host+location.pathname+location.hash);
}else if(key && location.pathname==='/invitation'){
  history.replaceState(null,'','/invitation');
  const msg=document.getElementById('msg');
  msg.textContent='Vérification de votre invitation…';
  fetch('/invitation',{method:'POST',headers:{Authorization:'Bearer '+key}})
  .then(r=>{if(r.ok) location.replace('/login');else msg.textContent='Invitation invalide. Demandez un nouveau lien.'})
  .catch(()=>msg.textContent='Connexion impossible. Rouvrez votre invitation.');
}
</script></html>`;

function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function invitationGate(hash: string, secret: string, origin: string) {
  if (!/^[a-f0-9]{64}$/.test(hash) || !secret) throw new Error('Invalid invitation configuration');
  const sign = (expires: string) =>
    createHmac('sha256', secret)
      .update('invitation:' + hash + ':' + expires)
      .digest('base64url');

  return (req: Request, res: Response, next: NextFunction) => {
    const revision = process.env.GENERICGN_RELEASE;
    if (req.path === '/invitation' && revision && /^[a-f0-9]{40}$/.test(revision)) {
      res.set('X-GenericGN-Release', revision);
    }
    res.set({
      'Cache-Control': 'private, no-store, no-cache, max-age=0, must-revalidate',
      Vary: '*',
      'X-Accel-Expires': '0',
      'Surrogate-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-Robots-Tag': 'noindex, nofollow',
      'Strict-Transport-Security': 'max-age=31536000',
    });
    if (req.headers.origin && req.headers.origin !== origin && req.method !== 'GET') {
      return res.status(403).end();
    }
    if (req.path === '/invitation' && req.method === 'POST') {
      const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization || '');
      if (!match || !equal(createHash('sha256').update(match[1]).digest('hex'), hash))
        return res.status(403).end();
      const expires = String(Math.floor(Date.now() / 1000) + lifetime);
      res.cookie(cookieName, expires + '.' + sign(expires), {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: lifetime * 1000,
      });
      return res.status(204).end();
    }
    const value =
      req.headers.cookie
        ?.split(';')
        .map((x) => x.trim())
        .find((x) => x.startsWith(cookieName + '='))
        ?.slice(cookieName.length + 1) || '';
    const match = /^(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(value);
    if (
      req.path !== '/invitation' &&
      match &&
      Number(match[1]) * 1000 > Date.now() &&
      equal(match[2], sign(match[1]))
    )
      return next();
    if (req.method === 'GET' && req.accepts('html') && !req.path.startsWith('/api/')) {
      return res
        .status(req.path === '/invitation' ? 200 : 403)
        .type('html')
        .send(invitationPage);
    }
    return res.status(403).json({ error: 'INVITATION_REQUIRED' });
  };
}
