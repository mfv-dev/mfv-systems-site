// Envoi d'e-mail à l'équipe : Resend d'abord, SMTP en secours. Renvoie true seulement si l'envoi est confirmé par le service.
const nodemailer = require('nodemailer');

async function send(to, subject, text, opts = {}) {
  const RK = process.env.RESEND_API_KEY;
  if (RK) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: 'Bearer ' + RK, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.RESEND_FROM || 'MFV Systems <contact@mfv-systems.fr>', to: [to], subject, text, reply_to: opts.replyTo || 'contact@mfv-systems.fr' })
      });
      if (r.ok) return true;
    } catch (e) { /* on essaie le SMTP */ }
  }
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    try {
      const port = Number(SMTP_PORT || 465);
      const tr = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
      const info = await tr.sendMail({ from: '"Agent MFV Systems" <' + SMTP_USER + '>', to, subject, text, replyTo: opts.replyTo });
      return !!(info && info.accepted && info.accepted.length);
    } catch (e) { return false; }
  }
  return false;
}
module.exports = { send };
