# Correspondance des URL — refonte du 29 novembre 2026

Domaine canonique conservé : `https://www.nexoslocal.fr`. Les chemins ci-dessous sont relatifs à ce domaine. Aucune page historique supprimée ou déplacée.

| Ancienne URL | URL après refonte | Traitement | Fichier |
| --- | --- | --- | --- |
| — | `/a-propos` | Nouvelle page, HTTP 200 | `a-propos.html` |
| — | `/accompagnement` | Nouvelle page, HTTP 200 | `accompagnement.html` |
| `/artisans-batiment` | `/artisans-batiment` | Conservée, HTTP 200 | `artisans-batiment.html` |
| `/audit-acquisition` | `/audit-acquisition` | Conservée, HTTP 200 | `audit-acquisition.html` |
| `/cgv` | `/cgv` | Conservée, HTTP 200 | `cgv.html` |
| `/confidentialite` | `/confidentialite` | Conservée, HTTP 200 | `confidentialite.html` |
| `/contact` | `/contact` | Conservée, HTTP 200 | `contact.html` |
| `/crm-automatisation` | `/crm-automatisation` | Conservée, HTTP 200 | `crm-automatisation.html` |
| `/generer-plus-de-prospects-b2c` | `/generer-plus-de-prospects-b2c` | Conservée, HTTP 200 | `generer-plus-de-prospects-b2c.html` |
| `/` | `/` | Conservée, HTTP 200 | `index.html` |
| `/mentions-legales` | `/mentions-legales` | Conservée, HTTP 200 | `mentions-legales.html` |
| `/obtenir-plus-demandes-devis-artisan` | `/obtenir-plus-demandes-devis-artisan` | Conservée, HTTP 200 | `obtenir-plus-demandes-devis-artisan.html` |
| `/optimisation-conversion` | `/optimisation-conversion` | Conservée, HTTP 200 | `optimisation-conversion.html` |
| `/referencement-local` | `/referencement-local` | Conservée, HTTP 200 | `referencement-local.html` |
| `/referencement-naturel` | `/referencement-naturel` | Conservée, HTTP 200 | `referencement-naturel.html` |
| — | `/ressources/contrats-nettoyage-bureaux` | Nouvelle page, HTTP 200 | `ressources/contrats-nettoyage-bureaux.html` |
| — | `/ressources/developper-conciergerie` | Nouvelle page, HTTP 200 | `ressources/developper-conciergerie.html` |
| — | `/ressources/premiers-clients` | Nouvelle page, HTTP 200 | `ressources/premiers-clients.html` |
| — | `/ressources/se-faire-connaitre-sans-local` | Nouvelle page, HTTP 200 | `ressources/se-faire-connaitre-sans-local.html` |
| — | `/ressources/trouver-clients-nettoyage` | Nouvelle page, HTTP 200 | `ressources/trouver-clients-nettoyage.html` |
| — | `/ressources` | Nouvelle page, HTTP 200 | `ressources.html` |
| — | `/secteurs/conciergeries` | Nouvelle page, HTTP 200 | `secteurs/conciergeries.html` |
| — | `/secteurs/independants` | Nouvelle page, HTTP 200 | `secteurs/independants.html` |
| — | `/secteurs/nettoyage` | Nouvelle page, HTTP 200 | `secteurs/nettoyage.html` |
| — | `/secteurs/professionnels-liberaux` | Nouvelle page, HTTP 200 | `secteurs/professionnels-liberaux.html` |
| — | `/secteurs/services-a-domicile` | Nouvelle page, HTTP 200 | `secteurs/services-a-domicile.html` |
| — | `/secteurs` | Nouvelle page, HTTP 200 | `secteurs.html` |
| `/site-internet-ou-google-maps-artisan` | `/site-internet-ou-google-maps-artisan` | Conservée, HTTP 200 | `site-internet-ou-google-maps-artisan.html` |
| `/strategie-acquisition-client-b2c` | `/strategie-acquisition-client-b2c` | Conservée, HTTP 200 | `strategie-acquisition-client-b2c.html` |

## Variantes et domaines historiques

| Source | Destination | Statut |
| --- | --- | --- |
| `nexoslocal.fr/:path*` | `https://www.nexoslocal.fr/:path*` | 308 permanent, déclaré explicitement dans Vercel ; déjà observé sur la racine publique |
| `nexosproduction.fr/:path*` | `https://www.nexoslocal.fr/:path*` | Redirection permanente existante conservée |
| `www.nexosproduction.fr/:path*` | `https://www.nexoslocal.fr/:path*` | Redirection permanente existante conservée |
| `/<page>.html` et `/<page>/` | `/<page>` | Normalisation Vercel `cleanUrls` / `trailingSlash`, conservée |
| `/index.html` | `/` | Normalisation existante |
| URL inconnue | Aucune page équivalente supposée | 404, pas de renvoi systématique vers l’accueil |

La prévisualisation contrôle les variantes de chemin en un saut. Les règles de domaines sont vérifiées dans la configuration ; leur application complète, ainsi que les combinaisons domaine + extension, devront être contrôlées sur Vercel après publication. Les URL `.html` ne sont pas utilisées dans le maillage ou le sitemap.
