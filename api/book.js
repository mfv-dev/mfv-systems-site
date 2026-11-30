// Réserve un créneau : crée le rendez-vous dans l'agenda Google MFV et envoie les e-mails de confirmation.
const nodemailer = require('nodemailer');
const { configured, freeSlots, createEvent, SLOT_MIN } = require('./_gcal');

const hits = new Map();
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s().-]{6,24}$/;
const clean = (v, n) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true });

  const name = clean(body.name, 120), hotel = clean(body.hotel, 160), phone = clean(body.phone, 30), email = clean(body.email, 160);
  const day = clean(body.day, 10), time = clean(body.time, 5);
  if (!name) return res.status(400).json({ error: 'name' });
  const digits = phone.replace(/\D/g, '');
  if (!PHONE.test(phone) || digits.length < 8 || digits.length > 15) return res.status(400).json({ error: 'phone' });
  if (email && !MAIL.test(email)) return res.status(400).json({ error: 'email' });
  if (!configured()) return res.status(503).json({ error: 'not_configured' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnue';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600 * 1000);
  if (recent.length >= 5) return res.status(429).json({ error: 'rate' });

  try {
    // Le créneau demandé doit être, à cet instant, un vrai créneau libre.
    const { slots } = await freeSlots(now);
    const slot = slots.find((s) => s.day === day && s.time === time);
    if (!slot) return res.status(409).json({ error: 'taken' });

    const when = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(slot.startMs));
    const summary = 'Démo MFV Systems · ' + name + (hotel ? ' (' + hotel + ')' : '');
    const description = ['Réservé depuis le site mfv-systems.fr', '', 'Nom : ' + name, 'Établissement : ' + (hotel || '-'), 'Téléphone : ' + phone, email ? 'E-mail : ' + email : ''].filter(Boolean).join('\n');
    const ev = await createEvent(slot.startMs, summary, description, email ? { email, name } : undefined);
    const meet = ev.hangoutLink || '';
    recent.push(now); hits.set(ip, recent);

    // Invitation Google (avec lien visio) envoyée seulement si le visiteur a laissé un e-mail (page /demo). L'équipe reçoit toujours une notification.
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEAD_TO } = process.env;
    const RK = process.env.RESEND_API_KEY;
    const viaSmtp = async () => {
      if (!(SMTP_HOST && SMTP_USER && SMTP_PASS)) return;
      try {
        const port = Number(SMTP_PORT || 465);
        const tr = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
        await tr.sendMail({
          from: '"Site MFV Systems" <' + SMTP_USER + '>', to: LEAD_TO || 'contact@mfv-systems.fr',
          subject: 'Nouveau rendez-vous : ' + name + ' · ' + when,
          text: ['Un rendez-vous vient d\'être réservé sur le site.', '', 'Quand : ' + when + ' (heure de Paris)', 'Nom : ' + name, 'Établissement : ' + (hotel || '-'), 'Téléphone : ' + phone, email ? 'E-mail : ' + email : '', meet ? 'Visio : ' + meet : ''].join('\n'),
        });
      } catch (e) { console.error('Notification impossible', e && e.code); }
    };
    // Avec Resend (si la clé RESEND_API_KEY est posée) : notification à l'équipe + confirmation au visiteur ; sinon le SMTP ci-dessus reste utilisé.
    if (RK) {
      const FROM = process.env.RESEND_FROM || 'MFV Systems <contact@mfv-systems.fr>';
      const send = (to, subject, text) => fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: 'Bearer ' + RK, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: FROM, to: [to], subject, text, reply_to: 'contact@mfv-systems.fr' }),
      }).then((r) => { if (!r.ok) console.error('Resend', r.status); return r.ok; }).catch((e) => { console.error('Resend', e && e.message); return false; });
      const team = process.env.LEAD_TO || 'contact@mfv-systems.fr';
      const teamOk = await send(team, 'Nouveau rendez-vous : ' + name + ' · ' + when,
        ['Un rendez-vous vient d\'être réservé sur le site.', '', 'Quand : ' + when + ' (heure de Paris)', 'Nom : ' + name, 'Établissement : ' + (hotel || '-'), 'Téléphone : ' + phone, email ? 'E-mail : ' + email : '', meet ? 'Visio : ' + meet : ''].filter((l) => l !== '').join('\n'));
      if (email) await send(email, 'Votre rendez-vous avec MFV Systems : ' + when,
        ['Bonjour ' + name + ',', '', 'Votre rendez-vous est confirmé : ' + when + ' (heure de Paris), 30 minutes.', meet ? 'Lien visio : ' + meet : 'Nous vous appelons au ' + phone + '.', '', 'Pour modifier ou annuler, répondez simplement à cet e-mail.', '', 'L\'équipe MFV Systems'].join('\n'));
      if (!teamOk) await viaSmtp();
    }
    if (!RK) await viaSmtp();
    return res.status(200).json({ ok: true, when });
  } catch (e) {
    console.error('Réservation impossible', e && e.message);
    return res.status(502).json({ error: 'calendar' });
  }
};
