"""Vérifie un brouillon et produit un fragment HTML hors production."""
import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

SITE = 'www.nexoslocal.fr'
THEMES = {'Visibilité locale', 'Acquisition client', 'Développement commercial', 'Conversion des prospects'}


def required_text(value):
    return isinstance(value, str) and bool(value.strip())


def internal_path(url):
    parsed = urlsplit(url)
    return not parsed.scheme and not parsed.netloc and parsed.path.startswith('/') and not parsed.path.startswith('//')


def prepare(data, existing, intents):
    for field in ('path', 'intent', 'theme', 'audience', 'title', 'description', 'heading', 'intro', 'cta_label', 'cta_url'):
        if not required_text(data.get(field)):
            raise ValueError(f'Champ obligatoire vide ou invalide : {field}')
    path = data['path']
    if not re.fullmatch(r'/ressources/[a-z0-9]+(?:-[a-z0-9]+)*', path):
        raise ValueError('Le chemin doit suivre /ressources/nom-du-guide.')
    if data['theme'] not in THEMES:
        raise ValueError('Choisir une thématique éditoriale reconnue.')
    mode = data.get('mode')
    if mode not in ('creation', 'mise-a-jour') or (path in existing) != (mode == 'mise-a-jour'):
        raise ValueError('Le mode doit correspondre à la présence du chemin dans le sitemap.')
    if data['intent'] not in intents or intents[data['intent']] != path:
        raise ValueError('Associer explicitement cette intention à la route dans le registre éditorial.')
    sections = data.get('sections', [])
    if len(sections) < 2 or not all(required_text(s.get('heading')) and s.get('paragraphs') and all(map(required_text, s['paragraphs'])) for s in sections):
        raise ValueError('Prévoir au moins deux sections avec des paragraphes exploitables.')
    if not any(s.get('kind') == 'exemple' for s in sections) or not any(s.get('kind') == 'actions' for s in sections):
        raise ValueError('Renseigner une section exemple et une section actions.')
    links = data.get('internal_links', [])
    if len({link['url'] for link in links}) < 2:
        raise ValueError('Prévoir au moins deux liens internes distincts.')
    for url in [link['url'] for link in links] + [data['cta_url']]:
        if not internal_path(url) or urlsplit(url).path not in existing or urlsplit(url).path == path:
            raise ValueError(f'Cible interne absente du sitemap ou lien vers soi-même : {url}')
    sources = data.get('sources', [])
    if not sources and not required_text(data.get('source_note')):
        raise ValueError('Renseigner des sources ou expliquer leur absence.')
    if any(urlsplit(s['url']).scheme != 'https' or not urlsplit(s['url']).hostname for s in sources):
        raise ValueError('Les références externes doivent être des liens HTTPS valides.')
    if not all(required_text(link.get('label')) for link in [*links, *sources]):
        raise ValueError('Chaque lien doit avoir un libellé descriptif.')

    e = html.escape

    def anchor(link):
        return f'<a href="{e(link["url"])}">{e(link["label"])}</a>'

    lines = ['<article aria-labelledby="titre-guide">', f'<h1 id="titre-guide">{e(data["heading"])}</h1>', f'<p>{e(data["intro"])}</p>']
    for section in sections:
        lines.extend(['<section>', f'<h2>{e(section["heading"])}</h2>'])
        lines.extend(f'<p>{e(p)}</p>' for p in section['paragraphs'])
        lines.append('</section>')
    lines.extend(['<h2>Pour aller plus loin</h2>', '<ul>'])
    lines.extend(f'<li>{anchor(link)}</li>' for link in links)
    lines.append('</ul>')
    if sources:
        lines.extend(['<h2>Sources</h2>', '<ul>'])
        lines.extend(f'<li>{anchor(source)}</li>' for source in sources)
        lines.append('</ul>')
    lines.extend([f'<p><a class="btn btn-primary" href="{e(data["cta_url"])}">{e(data["cta_label"])}</a></p>', '</article>'])
    return '\n'.join(lines) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('draft', type=Path)
    parser.add_argument('--sitemap', type=Path, required=True)
    parser.add_argument('--intents', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    try:
        data = json.loads(args.draft.read_text(encoding='utf-8'))
        intents = json.loads(args.intents.read_text(encoding='utf-8'))
        locations = ElementTree.parse(args.sitemap).getroot().findall('.//{*}url/{*}loc')
        paths = {urlsplit(el.text).path for el in locations if urlsplit(el.text).hostname == SITE}
        if '/' not in paths or '/contact' not in paths:
            raise ValueError('Fournir le sitemap URL de NexosLocal.')
        fragment = prepare(data, paths, intents)
        args.output.mkdir(parents=True, exist_ok=True)
        name = data['path'].rsplit('/', 1)[-1]
        (args.output / f'{name}.fragment.html').write_text(fragment, encoding='utf-8')
        metadata = {k: data[k] for k in ('path', 'intent', 'theme', 'audience', 'title', 'description', 'mode')}
        metadata.update(canonical=f'https://{SITE}{data["path"]}', status='a_relire')
        (args.output / f'{name}.meta.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    except (OSError, ValueError, KeyError, TypeError, AttributeError, ElementTree.ParseError) as error:
        parser.exit(1, f'{error}\n')


if __name__ == '__main__':
    main()
