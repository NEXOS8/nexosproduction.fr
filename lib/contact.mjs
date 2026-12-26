import { randomUUID, createHash } from 'node:crypto';
import { buildContactDraft } from '../assets/contact-draft.mjs';

const recipient = 'contact@nexoslocal.fr';
const origins = new Set(['https://www.nexoslocal.fr', 'https://nexoslocal.fr']);
// Best-effort per-instance protection; use a Vercel firewall rate rule as well.
const attempts = new Map();
const submissions = new Map();
export function createContactHandler({ send, configured, now = Date.now } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const reply = (code, message) => res.status(code).json({ ok: false, message });
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, 'Méthode non autorisée.'); }
    if (!origins.has(req.headers.origin)) return reply(403, 'Rechargez la page de contact puis réessayez.');
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return reply(415, 'Format non accepté.');
    let data = req.body;
    try { if (typeof data === 'string') data = JSON.parse(data); } catch { return reply(400, 'Demande invalide.'); }
    if (!data || typeof data !== 'object' || Array.isArray(data) || JSON.stringify(data).length > 10000) return reply(400, 'Demande invalide ou trop longue.');
    if (data.company_url) return reply(400, 'Demande non acceptée. Contactez directement NexosLocal si le problème persiste.');
    if (typeof data.email !== 'string' || data.email.length > 254 || !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(data.email)) return reply(400, 'Indiquez une adresse e-mail valide.');
    for (const [key, limit] of Object.entries({activity:160, zone:160, website:200, details:1500, name:100, phone:40, need:40, origin:40, discoverySource:40})) {
      if (data[key] != null && (typeof data[key] !== 'string' || data[key].length > limit)) return reply(400, 'Un champ est trop long ou invalide.');
    }
    if (!/^[a-f0-9-]{36}$/.test(data.requestId || '')) return reply(400, 'Rechargez la page puis réessayez.');
    let draft;
    try { draft = buildContactDraft(data); } catch { return reply(400, 'Indiquez votre activité.'); }
    if (!configured()) return reply(503, 'L’envoi est temporairement indisponible. Écrivez à contact@nexoslocal.fr ou appelez le 06 31 68 68 32.');
    const timestamp = now();
    for (const [key, item] of attempts) if (item.until < timestamp) attempts.delete(key);
    for (const [key, item] of submissions) if (item.until < timestamp) submissions.delete(key);
    const fingerprint = createHash('sha256').update(JSON.stringify(data)).digest('hex');
    const previous = submissions.get(data.requestId);
    if (previous) {
      if (previous.fingerprint !== fingerprint) return reply(409, 'Veuillez recharger la page.');
      if (previous.receipt) return res.status(200).json({ok:true, receipt:previous.receipt});
      return reply(409, 'Un envoi est déjà en cours. Patientez avant de réessayer.');
    }
    const ip = createHash('sha256').update(String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')).digest('hex');
    const attempt = attempts.get(ip) || { count:0, until:timestamp + 600000 };
    if (++attempt.count > 5 || attempts.size > 10000 || submissions.size > 10000) return reply(429, 'Trop de tentatives. Réessayez dans dix minutes ou contactez directement NexosLocal.');
    attempts.set(ip, attempt);
    const receipt = randomUUID();
    submissions.set(data.requestId, {fingerprint, until:timestamp + 3600000});
    try {
      const result = await send({
        from: {name:'NexosLocal — formulaire', address:recipient}, to:recipient,
        replyTo: data.email,
        subject:`[Site NexosLocal] ${draft.subject}`,
        text:`Nouvelle demande depuis le formulaire du site\nRéférence : ${receipt}\nE-mail : ${data.email}\nNom : ${data.name || 'Non renseigné'}\nTéléphone : ${data.phone || 'Non renseigné'}\n\n${draft.body}`,
        messageId:`<${data.requestId}@nexoslocal.fr>`,
        disableFileAccess:true, disableUrlAccess:true,
      });
      if (!result.accepted?.some(address => String(address).toLowerCase() === recipient)) throw new Error('not accepted');
      submissions.set(data.requestId, {fingerprint, receipt, until:timestamp + 3600000});
      return res.status(200).json({ok:true, receipt});
    } catch {
      submissions.delete(data.requestId);
      // Never log credentials or visitor information.
      return reply(502, 'L’envoi n’a pas pu être confirmé. Vérifiez votre connexion et réessayez, ou écrivez à contact@nexoslocal.fr.');
    }
  };
}
