# Publier les ressources NexosLocal

Le site sert des fichiers HTML statiques sur Vercel. Pour chaque lot, travailler sur une branche et ouvrir une pull request en brouillon. Relire deux ou trois contenus par semaine selon la disponibilité des sources et de la personne qui valide. Une mise à jour approfondie compte comme un contenu. La cadence suspend une publication si la demande n’est pas utile au lecteur ou si une affirmation reste invérifiable.

## Préparer puis relire

1. Relever les formulations dans Search Console, les questions recueillies dans les appels ou les réponses à la prospection et les contenus publics concurrents. Consigner ce qui a été réellement observé. Vérifier si une autre page couvre déjà le besoin.
2. Associer l’intention et la route dans `intentions.json`. Renseigner un fichier de brouillon sur le modèle de `plombier-chauffagiste.json`. Ajouter une action réalisable, un exemple explicitement illustratif, deux liens internes et les références nécessaires. Une illustration sert à expliquer une étape, une décision ou une donnée.
3. Générer localement le fragment HTML et ses métadonnées.

   ```sh
   python3 scripts/preparer-article.py docs/editorial/plombier-chauffagiste.json \
     --sitemap sitemap.xml --intents docs/editorial/intentions.json \
     --output /tmp/nexoslocal-brouillons
   ```

4. Relire chaque affirmation, vérifier chaque source et préciser le statut des preuves. Pour une étude de cas, consigner le périmètre, la période, le dénominateur, le mode de mesure et l’autorisation. Les outils d’IA peuvent aider à structurer et reformuler le brouillon. Une personne vérifie l’exactitude, les exemples et la contribution originale avant intégration.
5. Intégrer le fragment avec la navigation et la charte du site. Renseigner le title, la description, l’URL canonique, les métadonnées sociales et, le cas échéant, les données `Article`. Ajouter un lien depuis `/ressources` ou une page sectorielle et actualiser uniquement le `lastmod` des pages dont le contenu a changé. Tester le maillage, la lisibilité mobile et le CTA sur la prévisualisation.
6. Exécuter `npm test` et `python3 scripts/audit-seo.py`, faire approuver la pull request puis fusionner suivant le processus Vercel. Si nécessaire, revenir au déploiement Vercel précédent et corriger le dépôt par un revert du commit concerné. Si la route a déjà été indexée, rétablir un contenu utile à la même adresse ou justifier explicitement une redirection vers une réponse équivalente.

Le générateur vérifie le contrat de contenu, les liens vers le sitemap et le manifeste d’intentions. La validation humaine couvre la concurrence réelle, les affirmations, les preuves, la cannibalisation et le rendu. Le générateur écrit dans le dossier de sortie choisi et ne déclenche aucun déploiement.

[Google · Contenu utile](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) · [Google · Contenu et IA](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) · [Google · Règles antispam](https://developers.google.com/search/docs/essentials/spam-policies)
