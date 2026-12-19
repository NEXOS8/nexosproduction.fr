import { CONTACT_EMAIL, parseContactContext, contactCopy, buildContactDraft, directContactHref, copyContactText } from './contact-draft.mjs?v=20261219-1';

(() => {
  const menus = [...document.querySelectorAll('.mobile-menu')];
  const syncMenus = () => document.body.classList.toggle('menu-open', menus.some(menu => menu.open));
  const closeMenus = () => { menus.forEach(menu => { menu.open = false; }); syncMenus(); };
  menus.forEach(menu => {
    menu.addEventListener('toggle', syncMenus);
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenus));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const openMenu = menus.find(menu => menu.open);
      closeMenus();
      openMenu?.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menus.some(menu => menu.contains(event.target))) closeMenus();
  });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', closeMenus);

  const choices = [...document.querySelectorAll('[data-problem]')];
  const panels = [...document.querySelectorAll('.problem-panel')];
  if (choices.length && panels.length) {
    const showProblem = id => {
      panels.forEach(panel => { panel.hidden = panel.id !== id; });
      choices.forEach(choice => {
        const selected = choice.getAttribute('href') === '#' + id;
        choice.classList.toggle('is-active', selected);
        choice.setAttribute('aria-expanded', String(selected));
        choice.setAttribute('aria-controls', choice.hash.slice(1));
      });
    };
    choices.forEach(choice => {
      choice.setAttribute('role', 'button');
      choice.addEventListener('click', event => { event.preventDefault(); showProblem(choice.hash.slice(1)); });
      choice.addEventListener('keydown', event => { if (event.key === ' ') { event.preventDefault(); choice.click(); } });
    });
    const fromHash = () => panels.find(panel => '#' + panel.id === window.location.hash);
    showProblem(fromHash()?.id || panels[0].id);
    window.addEventListener('hashchange', () => { if (fromHash()) showProblem(fromHash().id); });
  }

  const form = document.querySelector('#project-form');
  if (form) {
    form.hidden = false;
    const need = form.elements.need;
    const context = parseContactContext(window.location.search);
    need.value = context.need;
    const status = document.querySelector('#form-status');
    const submit = form.querySelector('[type=submit]');
    let sending = false;
    let completed = false;
    const requestId = crypto.randomUUID();
    const updateContactCopy = () => {
      const copy = contactCopy(need.value);
      const labels = {
        'contact-breadcrumb': copy.breadcrumb,
        'contact-eyebrow': copy.eyebrow,
        'contact-heading-start': copy.headingStart,
        'contact-heading-end': copy.headingEnd,
        'contact-lead': copy.lead,
        'contact-response': copy.response,
        'contact-form-heading': copy.formHeading,
        'contact-form-intro': copy.formIntro,
        'activity-label-text': copy.activityLabel,
        'website-label-text': copy.websiteLabel,
        'details-label-text': copy.detailsLabel,
        'prepare-message-label': copy.submitLabel,
      };
      for (const [id, text] of Object.entries(labels)) document.getElementById(id).textContent = text;
      form.elements.activity.placeholder = copy.activityPlaceholder;
      form.elements.website.placeholder = copy.websitePlaceholder;
      form.elements.message.placeholder = copy.detailsPlaceholder;
      document.querySelector('#zone-field').hidden = !copy.artisan;
      document.querySelector('#mini-diagnostic-details').hidden = !copy.artisan;
      document.querySelector('#direct-email').href = directContactHref({ need: need.value, origin: context.origin });
      status.textContent = '';
      form.elements.activity.setCustomValidity('');
    };
    updateContactCopy();
    need.addEventListener('change', updateContactCopy);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending || completed || !form.reportValidity()) return;
      const payload = {
        activity: form.elements.activity.value.trim(),
        email: form.elements.email.value.trim(),
        name: form.elements.contact_name.value.trim(),
        phone: form.elements.phone.value.trim(),
        zone: form.elements.zone.value.trim(),
        website: form.elements.website.value.trim(),
        need: need.value,
        details: form.elements.message.value.trim(),
        origin: context.origin,
        discoverySource: form.elements.discovery_source?.value || undefined,
        company_url: form.elements.company_url.value,
        requestId,
      };
      try { buildContactDraft(payload); }
      catch (error) { status.textContent = error.message; return; }
      sending = true;
      submit.disabled = true;
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Envoi de votre demande en cours…';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const response = await fetch('/api/contact', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload), signal: controller.signal,
        });
        const result = await response.json().catch(() => { throw new Error('L’envoi n’a pas pu être confirmé. Réessayez ou contactez directement NexosLocal.'); });
        if (!response.ok || result.ok !== true || typeof result.receipt !== 'string') {
          throw new Error(result.message || 'L’envoi n’a pas pu être confirmé. Réessayez ou contactez directement NexosLocal.');
        }
        completed = true;
        status.textContent = 'Merci ! Votre demande a été transmise. NexosLocal vous répondra par e-mail, généralement sous deux jours ouvrés.';
        document.querySelector('#prepare-message-label').textContent = 'Demande transmise';
        // The server confirms SMTP acceptance, not inbox delivery or a signed customer.
        // Never send contact details or message contents to Google.
        try { window.gtag_report_conversion?.(undefined, result.receipt); } catch {}
        form.querySelectorAll('input, select, textarea').forEach(field => { field.disabled = true; });
      } catch (error) {
        status.textContent = error.name === 'AbortError'
          ? 'La confirmation tarde à arriver. Votre demande a peut-être été transmise. Vous pouvez joindre NexosLocal au 06 31 68 68 32.'
          : error.message || 'Connexion interrompue. Réessayez ou contactez directement NexosLocal.';
      } finally {
        clearTimeout(timeout);
        sending = false;
        submit.disabled = completed;
        form.removeAttribute('aria-busy');
        status.focus({preventScroll: true});
      }
    });
    const copyEmail = document.querySelector('#copy-email');
    const emailStatus = document.querySelector('#copy-email-status');
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', async () => {
      emailStatus.textContent = (await copyContactText(CONTACT_EMAIL, navigator.clipboard, 'email')).message;
    });
  }
})();
