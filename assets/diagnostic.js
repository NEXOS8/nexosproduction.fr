'use strict';

const options = [
  ['', 'Choisir une réponse'],
  ['0', 'Pas encore'],
  ['1', 'En partie'],
  ['2', 'Oui'],
];

const actions = {
  visibility: ['Vérifiez ce que voient vos prospects', 'Cherchez votre métier et votre ville sur un téléphone. Vérifiez que vos prestations, votre zone et votre contact sont visibles là où vous apparaissez.', '/ressources/se-faire-connaitre-sans-local', 'Se faire connaître sans local'],
  offer: ['Précisez le type de demandes que vous souhaitez', 'Choisissez deux prestations à proposer en priorité. Pour chacune, indiquez à qui elle s’adresse, où vous intervenez et comment faire une demande.', '/strategie-acquisition-client-b2c', 'Définir vos priorités commerciales'],
  channels: ['Choisissez un deuxième canal à tester', 'Pendant deux semaines, testez soit la recommandation auprès de partenaires, soit une amélioration ciblée de votre visibilité locale. Notez les demandes qui en résultent.', '/ressources/premiers-clients', 'Choisir vos premières actions'],
  contact: ['Essayez votre parcours de contact sur mobile', 'Demandez à une personne de trouver votre contact depuis son téléphone. Vérifiez qu’elle peut vous joindre et qu’elle sait quand vous répondrez.', '/optimisation-conversion', 'Améliorer le parcours de contact'],
  tracking: ['Suivez les demandes jusqu’au devis', 'Dans un tableau, renseignez la date, l’origine déclarée, la prestation, le statut et le résultat. Relisez-le chaque semaine pour savoir quoi ajuster.', '/crm-automatisation', 'Organiser le suivi des prospects'],
  capacity: ['Protégez votre capacité d’intervention', 'Listez les créneaux ou prestations que vous pouvez réellement accepter, puis fixez une date pour revoir votre disponibilité. Rendez vos délais visibles avant de chercher plus de demandes.', '/optimisation-conversion', 'Clarifier les demandes à recevoir'],
};

const form = document.querySelector('#diagnostic');
const result = document.querySelector('#result');
const heading = document.querySelector('#result-title');
const list = document.querySelector('#actions');
const note = document.querySelector('#capacity-note');

for (const select of form.querySelectorAll('select:not(#capacity)')) {
  for (const [value, label] of options) {
    select.add(new Option(label, value));
  }
}
form.hidden = false;

form.addEventListener('change', () => {
  result.hidden = true;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(form);
  const capacity = values.get('capacity');
  const order = ['contact', 'offer', 'visibility', 'tracking', 'channels'];
  const priority = order.sort((one, two) => Number(values.get(one)) - Number(values.get(two)));
  if (capacity !== 'yes') priority.unshift('capacity');

  note.textContent = capacity === 'yes'
    ? 'Commencez par une action cette semaine et observez les demandes qu’elle vous apporte.'
    : 'Votre disponibilité guide les actions à mettre en place en premier.';
  list.replaceChildren();
  for (const key of priority.slice(0, 3)) {
    const [title, description, path, linkText] = actions[key];
    const row = document.createElement('li');
    const strong = document.createElement('strong');
    strong.textContent = title;
    const link = document.createElement('a');
    link.href = path;
    link.textContent = linkText;
    row.append(strong, document.createTextNode(' — ' + description), document.createElement('br'), link);
    list.append(row);
  }
  result.hidden = false;
  heading.focus();
});
