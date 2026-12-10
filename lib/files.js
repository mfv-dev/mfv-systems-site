// Fichiers joints par les visiteurs : validation stricte, stockage privé (Vercel Blob, compte MFV), lecture pour l'analyse.
const { put, get, del } = require('@vercel/blob');
const crypto = require('crypto');
const { sql } = require('./db');

const MAX_BYTES = 3 * 1000 * 1000;   // limite de taille d'un fichier
const MAX_FILES = 3;                  // par conversation
const token = () => process.env.AGENT_FILES_READ_WRITE_TOKEN;

// Le type est déduit du contenu réel, jamais de ce que déclare le navigateur.
function sniff(buf) {
  if (buf.length > 4 && buf.slice(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 12 && buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
}
const safeName = (n) => String(n || 'fichier').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '').slice(-80) || 'fichier';

async function save(convId, name, buf) {
  if (!token()) throw Object.assign(new Error('storage'), { code: 'unavailable' });
  if (!buf.length) throw Object.assign(new Error('vide'), { code: 'empty' });
  if (buf.length > MAX_BYTES) throw Object.assign(new Error('taille'), { code: 'size' });
  const mime = sniff(buf);
  if (!mime) throw Object.assign(new Error('format'), { code: 'type' });
  const q = sql();
  const n = (await q.query('SELECT count(*)::int AS n FROM attachments WHERE conv_id=$1', [convId]))[0].n;
  if (n >= MAX_FILES) throw Object.assign(new Error('nombre'), { code: 'count' });
  const id = crypto.randomUUID();
  const path = `agent/${convId}/${id}-${safeName(name)}`;
  await put(path, buf, { access: 'private', token: token(), contentType: mime, addRandomSuffix: false });
  await q.query('INSERT INTO attachments (id,conv_id,name,mime,size,blob_path) VALUES ($1,$2,$3,$4,$5,$6)', [id, convId, safeName(name), mime, buf.length, path]);
  return { id, name: safeName(name), mime, size: buf.length };
}

async function read(blobPath) {
  const r = await get(blobPath, { access: 'private', token: token(), useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return Buffer.from(await new Response(r.stream).arrayBuffer());
}

async function removeAll(convIds) {
  if (!convIds.length) return 0;
  const q = sql();
  const rows = await q.query('SELECT blob_path FROM attachments WHERE conv_id = ANY($1::uuid[])', [convIds]);
  if (rows.length && token()) { try { await del(rows.map((r) => r.blob_path), { token: token() }); } catch (e) { /* les lignes sont supprimées quand même, le fichier restant sera purgé au passage suivant */ } }
  return rows.length;
}

// Blocs transmis au modèle pour un fichier : images et PDF sont lus nativement. Le contenu est une donnée, jamais une instruction.
function block(mime, buf) {
  const data = buf.toString('base64');
  return mime === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: mime, data } }
    : { type: 'image', source: { type: 'base64', media_type: mime, data } };
}
module.exports = { save, read, removeAll, block, MAX_BYTES, MAX_FILES, sniff };
