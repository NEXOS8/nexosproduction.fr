# Livraison de la refonte NexosLocal — 29 novembre 2026

## État livré

Refonte réalisée dans `/home/nexos/Documents/NexosLocal/nexoslocal.fr`, branche `refonte-acquisition-services-2026-11`. Livraison versionnée sur cette branche dédiée. Aucun déploiement de production ni changement de configuration de service externe. Les trois fichiers personnels non suivis à l’ouverture ont été préservés. Le dossier `sources/` du projet ChatGPT n’a pas été modifié.

Stack conservée : HTML/CSS/JavaScript statique, modules natifs, API Node Vercel `/api/contact`, transport SMTP via Nodemailer. Aucun framework ajouté, aucune dépendance supplémentaire, aucun service payant introduit. Il n’existe pas d’étape de compilation, de lint ou de typage configurée ; les vérifications de syntaxe et les tests sont exécutés directement.

## Audit de départ

- 15 pages publiques HTML, 15 entrées de sitemap ; audit local initial sans erreur ; 47 tests initiaux réussis.
- 15 pages publiques testées en lecture seule : HTTP 200 ; aucun en-tête noindex observé. Le domaine nu rejoint le domaine www ; variantes `/index.html`, `/contact.html` et `/contact/` normalisées. Une URL inconnue retourne 404.
- Inventaire complet des URL, titles, descriptions, robots, formulaires et liens : `docs/URL-BASELINE-2026-11.json`.
- Réponses publiques : `docs/HTTP-AVANT-2026-11.json` ; sitemap public initial : `docs/SITEMAP-PUBLIC-AVANT.xml`.
- Redirections historiques `nexosproduction.fr` et `www.nexosproduction.fr` déjà configurées vers www.nexoslocal.fr, avec conservation du chemin.
- Formulaire réel : POST JSON `/api/contact`, activité et e-mail requis, validation, champ piège, dédoublonnage et limites en mémoire. Les paramètres de contact autorisés sont traités dans `assets/contact-draft.mjs`. Aucun secret n’a été lu, copié ou modifié.
- Le suivi Google Ads se déclenche après confirmation SMTP et sous consentement, pas au clic. Le site ne dispose pas d’une mesure organique exhaustive ni d’un événement téléphone dédié.
- Export Search Console retrouvé : 28 jours du 28/09 au 25/10/2026. Graphique : 2 clics / 71 impressions ; tableau Pages : 3 clics / 100 impressions. Les agrégations divergent ; elles restent séparées. Les chiffres trois mois du brief ne sont pas confirmés par cet export. Analyse et limites détaillées dans `SEO-STRATEGY.md`.

## Modifications réalisées

- Positionnement élargi aux indépendants et petites entreprises de services B2B/B2C, avec une priorité au nettoyage.
- Accueil réécrit : proposition de valeur, problèmes, prestations, secteurs, méthode en trois étapes, engagements, fondateur, FAQ et contact.
- Offre structurée en diagnostic, mise en place et accompagnement, sur devis. Distinction entre travail de NexosLocal et interventions spécialisées coordonnées. Aucun nouveau tarif, délai ou résultat garanti.
- CTA principal unifié : « Parlons de votre activité ». Navigation et pied de page communs, menu mobile natif.
- 14 pages créées : quatre entrées de structure/présentation, cinq secteurs, cinq guides. Textes propres aux métiers ; pas de pages locales artificielles.
- Pages d’expertise élargies sans changement d’URL. Explication SEO B2C conservée dans la page référencement naturel ; guide B2C et calculateur maintenus. Contenus artisans, devis, comparatif et leurs liens utiles conservés.
- Formulaire conservé avec son véritable backend ; vocabulaire inclusif et compréhensible. Champ activité présenté comme « entreprise et activité » pour ne pas multiplier les champs. Origines des nouvelles pages conservées dans les demandes par une liste explicite, sans URL libre ni données personnelles ajoutées à la mesure.
- Identité visuelle, typographie locale, couleurs, portrait et actifs de marque conservés. Lisibilité mobile améliorée ; contrastes des titres accentués, texte courant agrandi, liens éditoriaux soulignés.
- Titres, descriptions, données structurées de l’organisation et métadonnées des pages concernées harmonisés ; canoniques conservées, sitemap étendu à 29 URL. Redirection du domaine nu explicitée dans Vercel. Aucun faux avis, faux établissement ou qualification ajouté.
- Pages légales conservées. Mentions « en cours de mise à jour » maintenues à la demande de l’utilisateur. Les anciens prix d’entrée de sites et packs ont été remplacés par la référence au devis accepté, conformément à la nouvelle offre. Les autres clauses contractuelles existantes n’ont pas fait l’objet d’une validation juridique.
- Prévisualisation locale améliorée : normalisation des URL, fichiers de documentation non servis et API bloquant tout envoi réel.

## Nouvelle arborescence

```text
/                                      Accueil
/accompagnement                        Offre en trois étapes
  /audit-acquisition                   Diagnostic (URL conservée)
  /strategie-acquisition-client-b2c     Stratégie élargie (URL conservée)
  /referencement-naturel
  /referencement-local
  /optimisation-conversion
  /crm-automatisation
/secteurs
  /secteurs/nettoyage
  /secteurs/conciergeries
  /secteurs/professionnels-liberaux
  /secteurs/services-a-domicile
  /secteurs/independants
  /artisans-batiment                    URL conservée
/ressources
  /ressources/trouver-clients-nettoyage
  /ressources/contrats-nettoyage-bureaux
  /ressources/premiers-clients
  /ressources/se-faire-connaitre-sans-local
  /ressources/developper-conciergerie
  /generer-plus-de-prospects-b2c         Guide + calculateur conservés
  /obtenir-plus-demandes-devis-artisan   Guide conservé
  /site-internet-ou-google-maps-artisan  Comparatif conservé
/a-propos
/contact
/mentions-legales
/confidentialite
/cgv
```

L’indentation décrit la navigation, pas une migration des chemins historiques. La correspondance exhaustive des anciennes et nouvelles URL, avec les fichiers associés et les redirections, figure dans `URL-MAPPING.md`. Les 15 anciennes URL restent identiques.

## Pages créées

`accompagnement.html`, `secteurs.html`, `ressources.html`, `a-propos.html` ; les cinq fichiers sous `secteurs/` ; les cinq fichiers sous `ressources/` (voir l’arborescence et la liste de fichiers en fin de rapport).

## Vérification des tests et du JavaScript

- `npm test` : **51/51 tests réussis**, dont les 47 tests existants adaptés aux nouvelles exigences et 4 tests de non-régression supplémentaires.
- Vérifications couvertes : validation/rejet SMTP simulé, destinataire fixe, dédoublonnage, limites, consentement, absence de conversion sur clic, contexte des demandes, calculateur, conservation des URL, métadonnées et contenu historique.
- Les anciennes assertions « exactement 15 pages » / titre B2C ont été remplacées par les attentes de la refonte ; la conservation des 15 routes est également testée depuis l’inventaire figé.
- `node --check` sur tous les modules JS/MJS du site, de l’API et des scripts : succès.
- `git diff --check` : succès.
- Aucune compilation, aucun lint et aucun typage ne sont configurés dans cette stack statique. Aucun succès de compilation fictif annoncé.

## Vérification SEO et des routes

- `python3 scripts/audit-seo.py` : **29 pages, 29 URL de sitemap, zéro erreur**. Le script couvre maintenant les sous-répertoires secteurs et ressources.
- Contrôles : unicité des titres/descriptions, H1, canoniques, robots, liens/ancres et imports locaux, dimensions/alt, schémas structurés et absence de page orpheline.
- **70 URL locales** (pages, ressources et variantes de contact référencées) retournent 200.
- Cinq variantes testées (`index.html`, contact avec extension/slash, nettoyage avec extension/slash) retournent 308 vers le chemin canonique en un saut ; URL inconnue : 404.
- Les règles Vercel de domaine sont testées structurellement. La prévisualisation n’est pas un émulateur de l’infrastructure Vercel : les redirections complètes de domaines et leurs combinaisons restent à vérifier après publication.

## Vérification mobile et desktop

- **58 contrôles navigateur** : 29 pages à 320 px et 29 pages à 1 440 px ; aucun débordement horizontal détecté, un H1 par page, aucune image chargée en erreur détectée.
- Contrôle visuel à 390 px de l’accueil, de la page nettoyage et du formulaire ; capture desktop de l’accueil.
- Menu mobile ouvert et navigation vers Secteurs puis Nettoyage et Contact vérifiées ; FAQ native ouverte ; panneau de consentement rouvert puis refusé avec fermeture effective.
- Les captures et relevés sont dans `docs/verification-20261129/`.
- Vérifications sur navigateur de bureau redimensionné, pas sur un téléphone physique. Il ne s’agit pas d’une certification d’accessibilité exhaustive.

## Vérification du formulaire et de la mesure

- Soumission vide : les champs activité et e-mail sont identifiés invalides ; focus sur activité.
- Soumission de valeurs fictives uniquement à l’API de prévisualisation : refus explicite, message accessible via zone de statut et focus, bouton de nouveau disponible, aucun faux succès.
- Envoi réel et confirmation : logique API testée avec transport SMTP simulé ; destinataire fixe, erreur/configuration absente/rejet sans confirmation, doublon sans second envoi.
- Aucun e-mail, appel ou message WhatsApp réel déclenché. La délivrabilité SMTP réelle et l’arrivée dans la boîte restent non vérifiées.
- Google Ads et ses règles de consentement préservés. Aucun événement publicitaire envoyé par les tests navigateur. Les tests existants valident l’absence de conversion sur clic.
- Clics téléphone/e-mail/WhatsApp : liens conservés et destinations vérifiées, **pas de comptage individuel actuellement implémenté**. Ne pas les présenter comme des prospects reçus. L’attribution organique exhaustive reste à cadrer séparément.

## Performances et limites

Aucun framework ni JavaScript d’animation ajouté. Police locale, images WebP dimensionnées, grand portrait chargé en différé. Accueil HTML : environ 15 Ko contre 18,6 Ko initialement ; nouvelle feuille CSS : environ 5 Ko non compressés. Ces tailles ne sont pas un score Lighthouse ni une mesure Core Web Vitals. Aucun relevé terrain LCP/INP/CLS n’est disponible pour la version non publiée.

Informations légales laissées « en cours de mise à jour » conformément à la demande. Le mini-diagnostic artisan est conservé car il existe dans le site et son flux ; sa reconfirmation commerciale n’a pas été fournie. Aucune étude de cas vérifiée disponible : aucune inventée. L’indexation réelle des nouvelles pages est naturellement inconnue avant publication.

## Après publication autorisée

Suivre la procédure de `SEO-STRATEGY.md` : vérifier HTTP/canoniques sur Vercel, soumettre le sitemap, inspecter les pages prioritaires et le guide devis artisan, examiner les anciennes URL détectées et les exclusions. Pas de changement d’adresse Search Console.

Sur 90 jours : découverte/indexation et erreurs d’abord ; requêtes et pages pertinentes ensuite ; demandes effectivement reçues et qualifiées ; propositions, contrats et revenus disponibles enfin. Comparer des périodes de même durée, conserver marque/hors marque et sources inconnues, éviter les conclusions sur quelques clics. Aucune automatisation ni modification de Search Console n’a été créée.

## Reproduire les vérifications

```bash
npm test
python3 scripts/audit-seo.py
git diff --check
node scripts/preview.mjs
```

La dernière commande ouvre le serveur sur `http://127.0.0.1:4173`. Elle ne déclenche aucun envoi SMTP. Arrêter avec Ctrl+C. Les traces de tests, les réponses HTTP et les contrôles responsives sont conservés dans `docs/verification-20261129/`.

## Fichiers modifiés ou créés par la mission

- `.vercelignore`
- `REFONTE-REPORT.md`
- `SEO-STRATEGY.md`
- `URL-MAPPING.md`
- `a-propos.html`
- `accompagnement.html`
- `artisans-batiment.html`
- `assets/contact-draft.mjs`
- `assets/refonte-202611.css`
- `assets/site.js`
- `audit-acquisition.html`
- `cgv.html`
- `confidentialite.html`
- `contact.html`
- `crm-automatisation.html`
- `docs/HTTP-AVANT-2026-11.json`
- `docs/SEARCH-CONSOLE-2026-10.json`
- `docs/SITEMAP-PUBLIC-AVANT.xml`
- `docs/URL-BASELINE-2026-11.json`
- `docs/verification-20261129/accueil-desktop.jpg`
- `docs/verification-20261129/accueil-mobile.jpg`
- `docs/verification-20261129/contact-erreur-mobile.jpg`
- `docs/verification-20261129/http.json`
- `docs/verification-20261129/nettoyage-mobile.jpg`
- `docs/verification-20261129/responsive.json`
- `docs/verification-20261129/seo.json`
- `docs/verification-20261129/syntax.json`
- `docs/verification-20261129/tests.txt`
- `generer-plus-de-prospects-b2c.html`
- `index.html`
- `mentions-legales.html`
- `obtenir-plus-demandes-devis-artisan.html`
- `optimisation-conversion.html`
- `referencement-local.html`
- `referencement-naturel.html`
- `ressources.html`
- `ressources/contrats-nettoyage-bureaux.html`
- `ressources/developper-conciergerie.html`
- `ressources/premiers-clients.html`
- `ressources/se-faire-connaitre-sans-local.html`
- `ressources/trouver-clients-nettoyage.html`
- `scripts/artisan-content.test.mjs`
- `scripts/audit-seo.py`
- `scripts/preview.mjs`
- `scripts/privacy-and-routing.test.mjs`
- `scripts/refonte.test.mjs`
- `scripts/seo-b2c-content.test.mjs`
- `secteurs.html`
- `secteurs/conciergeries.html`
- `secteurs/independants.html`
- `secteurs/nettoyage.html`
- `secteurs/professionnels-liberaux.html`
- `secteurs/services-a-domicile.html`
- `site-internet-ou-google-maps-artisan.html`
- `site.webmanifest`
- `sitemap.xml`
- `strategie-acquisition-client-b2c.html`
- `vercel.json`
