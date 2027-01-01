"""Build Pages and desktop staging from an explicit allowlist, never the workspace."""
import base64
import json
import shutil
import sys
from pathlib import Path

from version import ROOT, version

CORE = ('camp.webp', 'yard.webp', 'smithy.webp', 'trail.js', 'forge.js', 'fitting.js', 'data/forge-art.json', 'guide.html', 'guide.js', 'guide.css', 'resources.js', 'icon.png', 'release.json',
        'locales/ar.json', 'data/guide.json', 'data/library.json', 'data/inventory-art.json')
PUBLIC = CORE + ('index.html', 'home.js', 'home.css')
DESKTOP = ('main.cjs', 'preload.cjs', 'HunterJournal.lua')


def stage(folder, paths, target):
    for name in paths:
        source = ROOT / folder / name
        if not source.is_file() or source.resolve() != source:
            raise ValueError(f'Invalid input: {name}')
        dest = target / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, dest)


def reset(target):
    if target.resolve() != target:
        raise ValueError('Unexpected build target')
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)


def build_preview(dist):
    """Keep the introduction independent of the full journal data download."""
    def load(name):
        return json.loads((dist / name).read_text(encoding='utf-8'))

    monsters = load('data/guide.json')['monsters']
    plates = load('data/library.json')['plates']
    locale = load('locales/ar.json')
    directory = dist / 'preview'
    directory.mkdir()
    samples = []
    for index, monster in enumerate(monsters):
        art = plates.get(monster['slug'], monster)['art']
        prefix, encoded = art.split(',', 1)
        if prefix != 'data:image/webp;base64':
            raise ValueError('Unexpected preview format')
        (directory / f'{index}.webp').write_bytes(base64.b64decode(encoded, validate=True))
        sample = {key: monster[key] for key in ('slug', 'title', 'tipEN')}
        for field in ('labelAR', 'tipAR'):
            sample[field] = locale['strings'][monster[field].removeprefix('@ar:')]
        samples.append(sample)
    preview = {'version': version(), 'home': locale['home'], 'samples': samples,
               'builds': sum(2 for m in monsters for item in m['full'] if item)}
    (directory / 'index.json').write_text(json.dumps(preview, ensure_ascii=False), encoding='utf-8')


def forge_facts(target):
    """Use the desktop catalog as the single source of public equipment facts."""
    def load(name):
        return json.loads((ROOT / name).read_text(encoding='utf-8'))

    catalog = load('desktop/engine/data/catalog.json')
    facts = {key: catalog[key] for key in ('info', 'skills', 'routes', 'formulas')}
    facts['base'] = load('desktop/engine/data/builds.json')
    facts['weapons'] = load('web/data/weapons.json')
    facts['profiles'] = load('web/data/profiles.json')
    for name, spec in facts['weapons'].items():
        if spec.get('start'):
            facts['base']['zennyOnly'][name] = spec['start']
    for name, cost in facts['base']['zennyOnly'].items():
        facts['formulas'][name] = [{'prev': '', 'mat': {}, 'cost': cost}]
    (target / 'data/forge.json').write_text(json.dumps(facts, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def build(web_only=False):
    dist = ROOT / 'dist'
    reset(dist)
    stage('web', PUBLIC, dist)
    build_preview(dist)
    forge_facts(dist)
    (dist / '.nojekyll').touch()
    print('Pages:', version())
    if web_only:
        return
    app = ROOT / 'build' / 'app'
    reset(app)
    stage('web', CORE, app)
    shutil.copyfile(dist / 'data/forge.json', app / 'data/forge.json')
    stage('desktop', DESKTOP, app)
    sources = [Path(name) for name in ('importer.py', 'resources.py', 'engine.py', 'plain_wilds.py', 'planner.py',
               'data/builds.json', 'data/catalog.json', 'data/lookup.json', 'data/research.json')]
    stage('.', ('NOTICE.md',), app)
    if Path('importer.py') not in sources:
        raise ValueError('Missing import engine')
    stage('desktop/engine', sources, app / 'engine')
    meta = {'name':'huntwright', 'productName':'Huntwright', 'version':version(), 'main':'main.cjs'}
    (app / 'package.json').write_text(json.dumps(meta, indent=2) + '\n', encoding='utf-8')
    print('Desktop:', version())


if __name__ == '__main__':
    build('--web' in sys.argv)
