import {
  BadGatewayException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';

export const randomKey = () => randomBytes(32).toString('base64url');
export const digest = (value: string) => createHash('sha256').update(value).digest('base64url');

function config() {
  const clientId = process.env.PRIVATE_LARP_WIX_CLIENT_ID?.trim();
  const redirectUri = process.env.PRIVATE_LARP_REDIRECT_URI?.trim();
  if (!clientId || !redirectUri) return;
  try {
    const url = new URL(redirectUri);
    if (
      url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))
    )
      return;
    if (redirectUri !== url.origin + '/auth/private-larp/callback') return;
    return { clientId, redirectUri, origin: url.origin };
  } catch {
    return;
  }
}

// Only contact Wix. Do not follow redirects with authorization headers or log Wix responses.
async function wix<T>(path: string, schema: z.ZodType<T>, body?: object, token?: string) {
  try {
    const response = await fetch('https://www.wixapis.com' + path, {
      method: body ? 'POST' : 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) },
      body: body && JSON.stringify(body),
    });
    if (response.ok) return schema.parse(await response.json());
  } catch {
    // Sanitize errors before they reach the exception logger.
  }
  throw new BadGatewayException('PRIVATE_LARP_UNAVAILABLE');
}

const tokenSchema = z.object({ access_token: z.string().min(1) });
const redirectSchema = z.object({ redirectSession: z.object({ fullUrl: z.string().url() }) });
const memberSchema = z.object({
  member: z.object({
    id: z.string().min(1).max(128),
    status: z.string(),
    loginEmail: z.string().nullish(),
    profile: z.object({ nickname: z.string().nullish() }).nullish(),
  }),
});

@Injectable()
export class PrivateLarpProvider {
  get origin() {
    return config()?.origin ?? null;
  }

  private settings() {
    const settings = config();
    if (!settings) throw new ServiceUnavailableException('PRIVATE_LARP_DISABLED');
    return settings;
  }

  async start() {
    const { clientId, redirectUri } = this.settings();
    const state = randomKey();
    const verifier = randomKey();
    const visitor = await wix('/oauth2/token', tokenSchema, { clientId, grantType: 'anonymous' });
    const { redirectSession } = await wix(
      '/_api/redirects-api/v1/redirect-session',
      redirectSchema,
      {
        auth: {
          authRequest: {
            clientId,
            redirectUri,
            state,
            codeChallenge: digest(verifier),
            codeChallengeMethod: 'S256',
            responseMode: 'fragment',
            responseType: 'code',
            scope: 'offline_access',
          },
        },
        preferences: { additionalQueryParameters: { lang: 'fr' } },
      },
      visitor.access_token,
    );
    const url = new URL(redirectSession.fullUrl);
    if (
      !['https://www.privatelarp.com', 'https://privatelarp.com'].includes(url.origin) ||
      url.username ||
      url.password
    )
      throw new BadGatewayException('PRIVATE_LARP_SITE');
    return { url: url.href, state, verifier };
  }

  async member(code: string, verifier: string) {
    const { clientId, redirectUri } = this.settings();
    const token = await wix('/oauth2/token', tokenSchema, {
      clientId,
      redirectUri,
      grantType: 'authorization_code',
      code,
      codeVerifier: verifier,
    });
    const { member } = await wix(
      '/members/v1/members/my?fieldsets=FULL',
      memberSchema,
      undefined,
      token.access_token,
    );
    if (member.status !== 'APPROVED') throw new ForbiddenException('PRIVATE_LARP_PENDING');
    return {
      subject: 'private-larp:' + member.id,
      label: member.loginEmail || member.profile?.nickname || member.id,
    };
  }
}
