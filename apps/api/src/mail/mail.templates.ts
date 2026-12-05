const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function passwordResetEmail({
  link,
  validForMinutes,
}: {
  link: string;
  validForMinutes: number;
}) {
  const href = escapeHtml(link);
  const validity = validForMinutes === 60 ? '1 hour' : `${validForMinutes} minutes`;
  const subject = 'Reset your JobTrack password';
  const text = `We received a request to reset your JobTrack password. This link works for ${validity}:\n\n${link}\n\nIf you did not ask for this, ignore this email. Your password stays the same.\n\n— JobTrack`;
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f7f3eb;font-family:Arial,Helvetica,sans-serif;color:#23201c"><table role="presentation" width="100%"><tr><td align="center"><table role="presentation" width="100%" style="max-width:480px;background:#fff;border:1px solid #e2dbcf;border-radius:12px"><tr><td style="padding:32px 28px"><p style="font-size:20px;font-weight:700">JobTrack</p><h1 style="font-size:20px">Reset your password</h1><p>Choose a new password using the button below. The link works for ${validity}.</p><p><a href="${href}" style="display:inline-block;padding:12px 22px;background:#f4701f;color:#23201c;text-decoration:none;border-radius:8px;font-weight:600">Reset password</a></p><p style="font-size:13px;color:#625d55">If the button does not work, paste this link into your browser:</p><p style="font-size:13px;word-break:break-all"><a href="${href}">${href}</a></p><p style="font-size:13px;color:#625d55">If you did not ask for this, ignore this email. Your password stays the same.</p></td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}
