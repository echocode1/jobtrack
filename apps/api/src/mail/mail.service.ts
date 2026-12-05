import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}
const MASKED = (address: string) => {
  const at = address.lastIndexOf('@');
  return at <= 0 ? '***' : `${address[0]}***${address.slice(at)}`;
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor(private readonly config: ConfigService) {}

  async send(message: MailMessage): Promise<void> {
    const host = this.config.get<string>('SMTP_HOST');
    if (!host) {
      if (process.env.NODE_ENV === 'production') {
        this.logger.warn('No SMTP server configured (set SMTP_HOST). Email not sent.');
      } else {
        this.logger.log(
          `[dev mail] to=${message.to} subject="${message.subject}"\n${message.text}`,
        );
      }
      return;
    }
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    if (!!user !== !!pass)
      throw new Error('SMTP_USER and SMTP_PASS must either both be set or both be empty');
    const port = this.config.get<number>('SMTP_PORT') ?? 587;
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: this.config.get<boolean>('SMTP_SECURE') ?? false,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      ...(user && pass ? { auth: { user, pass } } : {}),
    });
    try {
      const info = await transport.sendMail({
        from: this.config.get<string>('MAIL_FROM') || 'JobTrack <no-reply@localhost>',
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });
      if (info.rejected?.length)
        throw new Error(`SMTP refused recipient: ${info.response ?? 'no reason given'}`);
      this.logger.log(`Email to ${MASKED(message.to)} accepted by ${host}:${port}`);
    } finally {
      transport.close();
    }
  }
}
