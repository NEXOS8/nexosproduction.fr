# Formulaire direct — 5 novembre 2026

## Activation

Vercel, projet `nexosproduction.fr`, Settings → Environment Variables :
- `CONTACT_SMTP_PASSWORD` : mot de passe de la boîte `contact@nexoslocal.fr`, environnement Production, sensible.
- Ne jamais placer ce mot de passe dans le dépôt ni dans le navigateur.
- Déployer après ajout de la variable. SMTP OVH : smtp.mail.ovh.net, TLS 465.
- Vérifier la connexion SMTP puis effectuer un envoi contrôlé et vérifier sa réception (et les indésirables). Ne pas tester en cliquant une annonce payante.

## Fonctionnement

POST /api/contact valide les champs et transmet uniquement à contact@nexoslocal.fr. Reply-To contient l’adresse du prospect. Pas de réponse automatique au visiteur, ni de destinataire libre. Aucune journalisation du message ou des secrets. Le refus publicitaire n’empêche pas l’envoi.

Google Ads Contact (libellé existant RIWUCLLQ-60dEJjZ5YlF) n’est appelé qu’après acceptation SMTP, avec un identifiant aléatoire de transaction. Les clics mail/téléphone/WhatsApp ne sont plus comptés. Aucun champ du prospect ne passe dans cet événement. L’historique antérieur reste composé de clics. Renommer manuellement l’action Ads « Demande formulaire transmise », garder principale et comptage Une. L’action page vue « Nous contacter » doit rester secondaire. Aucun paramètre du compte Ads n’est modifié par le déploiement.

Acceptation SMTP ≠ livraison en boîte de réception ≠ client signé. L’avertissement Google sur le suivi avancé n’est pas corrigé par ce formulaire. Le site ne configure pas de transmission des coordonnées à Google.

## Protection et limites

Origine autorisée, JSON uniquement, limites de longueur, destinataire fixe, champ piège, verrouillage du bouton, identifiant de demande et dédoublonnage en mémoire pendant une heure. Limite de 5 tentatives par adresse IP sur dix minutes **par instance Vercel**. Les protections en mémoire ne sont pas globales et repartent à zéro lors d’un redémarrage ; une règle de limitation Vercel Firewall sur POST /api/contact est recommandée si des abus apparaissent. Une coupure après acceptation SMTP peut laisser une confirmation incertaine ; le navigateur n’annonce alors pas de succès. SMTP ne garantit pas un envoi exactement une fois à travers les redémarrages.

## Vérifications

`npm test` : validation serveur, rejet/injection, erreurs SMTP, absence de secret, doublons, limite de débit, réponse serveur et mesure front, consentement, absence de conversion sur les clics, liens et contexte existants.
