# Simplification de NexosLocal.fr

## Point de départ

Les 29 URL du sitemap public ont été visitées à 1 440 px et à 390 px. Le code de la refonte part de la branche SEO de la pull request nº 1, qui contient trois URL supplémentaires. Les pages publiques répétaient la méthode et la présentation commerciale, et le pied de page reproduisait une grande partie du menu. Plusieurs intitulés de prestations supposaient de connaître le vocabulaire du marketing.

La navigation contient trois entrées et un accès au rendez-vous. Les prestations détaillées sont accessibles depuis Accompagnement. Les guides sont organisés par question. Sur les pages métier, les actions proposées se rattachent aux prestations et contraintes du métier. L’accueil reprend l’identité papier, encre et corail, avec le portrait existant de l’interlocuteur. La preuve présentée est une mise en œuvre observable sur le site.

| Texte visible dans la zone principale, à 1 440 px | Production | Préproduction |
| --- | ---: | ---: |
| Accueil | 547 mots | 226 mots |
| Accompagnement | 450 mots | 169 mots |
| Artisans du bâtiment | 2 077 mots | 457 mots |
| Entreprises de nettoyage | 656 mots | 174 mots |
| Référencement naturel | 1 237 mots | 1 095 mots |

Mesure avant interaction, par séparation des mots sur les espaces. La compréhension en cinq secondes reste à valider avec des visiteurs de la cible. La commande « Demander un rendez-vous » conduit au formulaire. La réponse par e-mail permet de convenir du créneau.

## Décisions par URL

| URL | Décision |
| --- | --- |
| `/` | Cinq sections. Une seule présentation du fondateur, une seule explication de l’offre, une preuve observable. Les réponses détaillées sont disponibles depuis Accompagnement, les Métiers et les Guides. |
| `/accompagnement` | Mettre en avant les résultats attendus, le cadre du devis et les responsabilités. Déplacer le détail des services dans un volet. |
| `/a-propos` | Conserver le parcours du fondateur et les engagements. Retirer la répétition de la méthode. |
| `/contact` | Afficher l’activité, l’e-mail et les précisions utiles dès le départ. Placer les informations complémentaires dans un volet. Conserver le formulaire adapté aux artisans et les moyens de contact direct. |
| `/secteurs` | Une liste de métiers, une invitation pour les autres activités de services. |
| `/artisans-batiment` | Conserver le mini-diagnostic, les chantiers à cibler, le suivi des devis et la démonstration existante. Fusionner les explications redondantes. |
| `/secteurs/plombiers-chauffagistes` | Conserver la page courte de la branche SEO, le guide associé et le mini-diagnostic. |
| `/secteurs/nettoyage` | Regrouper l’offre, les contrats récurrents et le devis en trois étapes. Conserver l’accès aux deux guides. |
| `/secteurs/conciergeries` | Regrouper la recherche de propriétaires et la qualification des missions. Conserver la distinction avec les services réglementés. |
| `/secteurs/independants` | Conserver la clarification de l’offre et le choix d’actions réalistes. Relier aux guides de démarrage. |
| `/secteurs/professionnels-liberaux` | Conserver les modalités de contact, les obligations professionnelles et l’exclusion des données de santé. |
| `/secteurs/services-a-domicile` | Regrouper zone, créneaux, informations de confiance et prise de rendez-vous. |
| `/audit-acquisition` | Présenter les vérifications, les livrables et le lien vers l’outil gratuit. Réserver le détail de la démarche à l’offre sur devis. |
| `/strategie-acquisition-client-b2c` | Employer les mots « clients », « prestations » et « demandes ». Conserver le calculateur via un lien. |
| `/referencement-naturel` | Conserver le détail pédagogique, les recherches, les exemples, les ancres et la mesure. Retirer deux sections de présentation redondantes. |
| `/referencement-local` | Conserver le contenu sur les fiches Google, l’éligibilité et les prestations. Retirer deux sections générales répétées. |
| `/optimisation-conversion` | Expliquer où se perdent les demandes et comment mesurer une correction. |
| `/crm-automatisation` | Présenter le suivi des demandes et des relances avant le choix d’un outil. |
| `/ressources` | Quatre familles de questions, sans deuxième présentation de l’offre commerciale. |
| `/ressources/diagnostic-acquisition` | Conserver le questionnaire et son chemin vers le formulaire. |
| `/ressources/contrats-nettoyage-bureaux` | Conserver le guide sur le décideur, la visite, le devis et les relances. |
| `/ressources/trouver-clients-nettoyage` | Conserver la méthode de recherche de clients et la liste d’actions. |
| `/ressources/trouver-clients-plombier-chauffagiste` | Conserver le plan sur deux semaines et son exemple pratique. |
| `/ressources/developper-conciergerie` | Conserver les étapes et les critères de qualification des propriétaires. |
| `/ressources/premiers-clients` | Conserver les actions de démarrage et le premier retour d’expérience. |
| `/ressources/se-faire-connaitre-sans-local` | Conserver les alternatives à une vitrine et les conditions liées à Google. |
| `/generer-plus-de-prospects-b2c` | Conserver la ressource détaillée, son calculateur et ses liens vers les pages de service. |
| `/obtenir-plus-demandes-devis-artisan` | Conserver le guide détaillé, les étapes et l’accès au mini-diagnostic. |
| `/site-internet-ou-google-maps-artisan` | Conserver le comparatif et son mode de contact direct. |
| `/mentions-legales` | Nouveau cadre visuel autour du texte existant. Les données légales à compléter restent à confirmer par le propriétaire. |
| `/confidentialite` | Nouveau cadre visuel autour du texte existant. Consentement toujours modifiable depuis le pied de page. |
| `/cgv` | Nouveau cadre visuel autour du texte existant. |

## Publication et retour arrière

La branche comprend les améliorations de la pull request SEO nº 1. La version d’ensemble peut être validée en préproduction. Les tests comparent les 32 routes à la base SEO. Canonical, titles, descriptions, directives d’indexation, JSON-LD et ancres de contenu restent identiques. Les liens et ressources passent l’audit du dépôt. Le nouveau parcours de contact a été testé avec des réponses serveur simulées.

Relire le parcours et valider un envoi SMTP de test autorisé avant la mise en ligne. En cas de retour arrière après publication, rétablir le déploiement Vercel précédent et annuler le commit de simplification dans Git. Une restauration vers la base SEO est également possible si ses trois nouvelles pages doivent rester disponibles.
