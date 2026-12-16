export const CONTACT_EMAIL = 'contact@nexoslocal.fr';

export const CONTACT_LIMITS = Object.freeze({ activity: 160, zone: 160, website: 200, details: 1500 });

const needs = Object.freeze({
  artisans: 'Recevoir le mini-diagnostic offert pour mon entreprise du bâtiment',
  appels: 'Obtenir plus d’appels et de prospects',
  audit: 'Comprendre mon acquisition actuelle',
  strategie: 'Définir ma stratégie et mes priorités',
  accompagnement: 'Être accompagné dans la mise en œuvre',
  paid: 'Étudier la publicité pour mon activité',
  automatisation: 'Étudier un besoin d’automatisation',
  conversion: 'Comprendre pourquoi les visites deviennent peu de contacts',
  expertises: 'Coordonner une intervention spécialisée',
});
const aliases = Object.freeze({ local: 'expertises', seo: 'expertises', suivi: 'automatisation' });
const origins = Object.freeze({
  accueil: 'Accueil NexosLocal',
  'nettoyage': 'secteurs/nettoyage',
  'conciergeries': 'secteurs/conciergeries',
  'professions-liberales': 'secteurs/professionnels-liberaux',
  'services-domicile': 'secteurs/services-a-domicile',
  'independants': 'secteurs/independants',
  'guide-nettoyage': 'ressources/trouver-clients-nettoyage',
  'guide-contrats-nettoyage': 'ressources/contrats-nettoyage-bureaux',
  'guide-premiers-clients': 'ressources/premiers-clients',
  'guide-sans-local': 'ressources/se-faire-connaitre-sans-local',
  'guide-conciergerie': 'ressources/developper-conciergerie',
  'accompagnement': 'accompagnement',
  'a-propos': 'a-propos',

  'offre-artisans': 'Offre artisans NexosLocal',
  'guide-devis': 'Guide demandes de devis NexosLocal',
  'referencement-local': 'Page référencement local NexosLocal',
  'referencement-naturel': 'Page référencement naturel NexosLocal',
  'audit-acquisition': 'Diagnostic d’acquisition',
  'autodiagnostic': 'Auto-diagnostic acquisition',
  'guide-plombiers': 'Guide plomberie-chauffage',
  'plombiers-chauffagistes': 'Secteur plomberie-chauffage',
});

const discoverySources = Object.freeze({
  'google-resultats': 'Résultats Google (hors annonces)',
  'google-maps': 'Google Maps',
  'annonce': 'Annonce en ligne',
  'recommandation': 'Recommandation ou partenaire',
  'prise-contact': 'NexosLocal m’a contacté',
  'autre': 'Autre',
  'inconnue': 'Je ne sais pas',
});

export function resolveContactNeed(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  const candidate = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
  return Object.hasOwn(needs, candidate) ? candidate : 'appels';
}

export function resolveContactOrigin(value) {
  const candidate = typeof value === 'string' ? value.trim() : '';
  return Object.hasOwn(origins, candidate) ? candidate : null;
}

export function parseContactContext(search = '') {
  const parameters = new URLSearchParams(search);
  return {
    need: resolveContactNeed(parameters.get('besoin')),
    origin: resolveContactOrigin(parameters.get('origine')),
  };
}

// Only plain text enters a draft. Single-line fields cannot add mail headers.
export function normaliseContactField(value, limit, multiline = false) {
  const wellFormed = text => Array.from(text, character => {
    const code = character.charCodeAt(0);
    return character.length === 1 && code >= 0xd800 && code <= 0xdfff ? '\ufffd' : character;
  }).join('');
  const text = wellFormed(String(value ?? ''))
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  const cleaned = multiline ? text : text.replace(/\s+/g, ' ');
  return wellFormed(cleaned.trim().slice(0, limit));
}

export function contactCopy(value) {
  if (resolveContactNeed(value) === 'artisans') {
    return {
      artisan: true,
      breadcrumb: 'Mini-diagnostic pour artisans',
      eyebrow: 'Mini-diagnostic offert · Sans engagement',
      headingStart: 'Trois priorités pour',
      headingEnd: 'vos demandes de devis.',
      lead: 'Présentez votre métier, votre zone et votre site ou fiche Google si vous en avez. Vous recevrez un retour manuel avec trois priorités adaptées à votre présence actuelle.',
      response: 'Un retour manuel, généralement sous deux jours ouvrés.',
      formHeading: 'Présentez votre entreprise artisanale',
      formIntro: 'Indiquez votre métier et votre e-mail. Votre demande nous sera transmise directement.',
      activityLabel: 'Votre métier',
      activityPlaceholder: 'Ex. rénovation de salles de bain',
      websiteLabel: 'Votre site ou votre fiche Google',
      websitePlaceholder: 'Adresse de votre site ou lien vers votre fiche Google',
      detailsLabel: 'Votre objectif',
      detailsPlaceholder: 'Ex. recevoir plus de demandes de rénovation dans ma zone…',
      submitLabel: 'Envoyer ma demande de mini-diagnostic',
    };
  }
  return {
    artisan: false,
    breadcrumb: 'Parlons de vos besoins en clients',
    eyebrow: 'Premier échange · Sans engagement',
    headingStart: 'Parlons de vos',
    headingEnd: 'besoins en clients.',
    lead: 'Vous développez une activité de services ? Parlons de votre situation, de vos objectifs et des pistes d’accompagnement adaptées. Le premier échange est sans engagement.',
    response: 'Une réponse directe, généralement sous deux jours ouvrés.',
    formHeading: 'Commençons par votre activité.',
    formIntro: 'Indiquez votre activité et votre e-mail pour recevoir notre réponse. Votre demande nous sera transmise directement.',
    activityLabel: 'Votre entreprise et votre activité',
    activityPlaceholder: 'Ex. entreprise de nettoyage de bureaux',
    websiteLabel: 'Votre site web',
    websitePlaceholder: 'votre-entreprise.fr',
    detailsLabel: 'Quelques précisions',
    detailsPlaceholder: 'Le besoin principal de votre entreprise et les actions déjà essayées…',
    submitLabel: 'Envoyer ma demande',
  };
}

export function buildContactDraft(values = {}) {
  const need = resolveContactNeed(values.need);
  const origin = resolveContactOrigin(values.origin);
  const originLabel = origin ? origins[origin] : 'Inconnue';
  const activity = normaliseContactField(values.activity, CONTACT_LIMITS.activity);
  if (!activity) throw new Error(need === 'artisans' ? 'Indiquez votre métier.' : 'Indiquez votre activité.');
  const zone = normaliseContactField(values.zone, CONTACT_LIMITS.zone);
  const website = normaliseContactField(values.website, CONTACT_LIMITS.website);
  const details = normaliseContactField(values.details, CONTACT_LIMITS.details, true);
  const artisan = need === 'artisans';
  const lines = ['Bonjour,', ''];
  if (artisan) lines.push('Je souhaite recevoir le mini-diagnostic offert : trois priorités pour développer les demandes de devis de mon entreprise du bâtiment.', '');
  lines.push(`${artisan ? 'Mon métier' : 'Mon activité'} : ${activity}`);
  if (artisan && zone) lines.push(`Ma zone d’intervention : ${zone}`);
  if (website) lines.push(`${artisan ? 'Mon site ou ma fiche Google' : 'Mon site'} : ${website}`);
  if (!artisan) lines.push(`Ma priorité : ${needs[need]}`);
  if (details) lines.push('', artisan ? `Mon objectif : ${details}` : details);
  lines.push('', `Origine du parcours : ${originLabel}`);
  const source = values.discoverySource;
  if (typeof source === 'string' && Object.hasOwn(discoverySources, source)) {
    lines.push(`Source déclarée : ${discoverySources[source]}`);
  }
  lines.push('', artisan ? 'Merci pour votre retour !' : 'Pouvons-nous en discuter ?\n\nMerci !');
  const body = lines.join('\n');
  const subject = `${artisan ? 'Mini-diagnostic artisan' : 'Parlons de mon projet'} — ${activity} [Origine : ${originLabel}]`;
  return {
    need, origin, subject, body,
    emailHref: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsappHref: `https://wa.me/33631686832?text=${encodeURIComponent(body)}`,
  };
}

export function directContactHref({ need, origin } = {}) {
  const artisan = resolveContactNeed(need) === 'artisans';
  const knownOrigin = resolveContactOrigin(origin);
  const originLabel = knownOrigin ? origins[knownOrigin] : 'Inconnue';
  const subject = `${artisan ? 'Mini-diagnostic artisan' : 'Depuis NexosLocal — mon projet'} [Origine : ${originLabel}]`;
  const body = artisan
    ? `Bonjour,\n\nJe souhaite recevoir le mini-diagnostic offert : trois priorités pour développer mes demandes de devis.\n\nMon métier :\nMa zone d’intervention (facultatif) :\nMon site ou ma fiche Google (facultatif) :\nMon objectif (facultatif) :\n\nOrigine du parcours : ${originLabel}\n\nMerci !`
    : `Bonjour,\n\nJe souhaite échanger sur mon acquisition de clients.\n\nMon activité :\nMon site :\nCe que je souhaite améliorer :\n\nOrigine du parcours : ${originLabel}\n\nPouvons-nous en discuter ?\n\nMerci !`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// The caller supplies the browser clipboard; absence or refusal remains usable.
export async function copyContactText(text, clipboard, kind = 'message') {
  try {
    if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
    await clipboard.writeText(text);
    return { ok: true, message: kind === 'email'
      ? 'Adresse copiée. Collez-la dans le destinataire de votre messagerie.'
      : 'Message copié. Vous pouvez le coller dans un e-mail à contact@nexoslocal.fr.' };
  } catch {
    return { ok: false, message: kind === 'email'
      ? 'Copie indisponible. Sélectionnez et copiez l’adresse affichée : contact@nexoslocal.fr.'
      : 'Sélectionnez le message ci-dessus pour le copier, puis écrivez à contact@nexoslocal.fr.' };
  }
}
