import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { z } from 'zod';

export function webOrigin() {
  const value =
    process.env.WEB_ORIGIN ||
    (process.env.NODE_ENV !== 'production'
      ? process.env.CORS_ORIGIN?.split(',')[0] || 'http://localhost:3000'
      : '');
  const url = new URL(value);
  if (
    value !== url.origin ||
    (url.protocol !== 'https:' &&
      !(
        process.env.NODE_ENV !== 'production' &&
        url.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(url.hostname)
      ))
  ) {
    throw new Error('Invalid WEB_ORIGIN');
  }
  return url.origin;
}

export function checkMailConfig() {
  if (process.env.MAIL_TRANSPORT === 'file' && process.env.NODE_ENV !== 'production') return;
  if (!z.string().email().safeParse(process.env.MAIL_FROM).success)
    throw new Error('Invalid MAIL_FROM');
  if (process.env.MAIL_TRANSPORT === 'sendmail') return;
  if (
    process.env.MAIL_TRANSPORT !== 'smtp' ||
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASSWORD ||
    !['465', '587'].includes(process.env.SMTP_PORT || '465')
  ) {
    throw new Error('Missing SMTP settings');
  }
}

@Injectable()
export class RegistrationMail {
  async send(to: string, token: string) {
    try {
      checkMailConfig();
      const link = webOrigin() + '/confirmation#code=' + token;
      const text = [
        'Bienvenue sur Kandorya,',
        'Confirmez votre adresse et choisissez votre mot de passe en ouvrant ce lien dans le navigateur où vous avez demandé votre inscription.',
        link,
        'Ce lien est valable 30 minutes et ne fonctionne qu’une fois.',
        'Si vous n’avez pas demandé cette inscription, ignorez ce message.',
      ].join('\n\n');
      if (process.env.MAIL_TRANSPORT === 'file' && process.env.NODE_ENV !== 'production') {
        const dir = resolve(__dirname, '../../../../../../.local-mail');
        await mkdir(dir, { recursive: true, mode: 0o700 });
        await writeFile(resolve(dir, randomUUID() + '.txt'), 'À : ' + to + '\n\n' + text, {
          mode: 0o600,
          flag: 'wx',
        });
        return;
      }
      const port = Number(process.env.SMTP_PORT || 465);
      const transport =
        process.env.MAIL_TRANSPORT === 'sendmail'
          ? createTransport({ sendmail: true, path: '/usr/sbin/sendmail', newline: 'unix' })
          : createTransport({
              host: process.env.SMTP_HOST,
              port,
              secure: port === 465,
              requireTLS: true,
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 20000,
              auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
            });
      await transport.sendMail({
        from: { name: 'Kandorya', address: process.env.MAIL_FROM! },
        to,
        subject: 'Confirmez votre adresse pour créer votre compte Kandorya',
        text,
      });
    } catch {
      throw new ServiceUnavailableException('MAIL_UNAVAILABLE');
    }
  }
}
