"""Build Pages and desktop staging from an explicit allowlist, never the workspace."""
import json
import shutil
import sys
from pathlib import Path

from version import ROOT, version

CORE = ('guide.html', 'guide.js', 'guide.css', 'resources.js', 'icon.png', 'release.json',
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


def build(web_only=False):
    dist = ROOT / 'dist'
    reset(dist)
    stage('web', PUBLIC, dist)
    (dist / '.nojekyll').touch()
    print('Pages:', version())
    if web_only:
        return
    app = ROOT / 'build' / 'app'
    reset(app)
    stage('web', CORE, app)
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
