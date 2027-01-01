"""Check the exact public Git file set, including the index before a commit."""
import json
from hashlib import sha256
import re
import subprocess
import sys
from pathlib import Path

from version import ROOT, bump, read

AR = 'web/locales/ar.json'
ref = '' if '--staged' in sys.argv else None
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')[:-1]
for name in files:
    if (ROOT / name).is_symlink() or re.search(
        r'(^|/)(\.cache|\.env[^/]*|private|node_modules|build|dist|release|HunterJournal\.json|[^/]*Slot[^/]*\.json)(/|$)|\.(sav|key|token|pem|exe|AppImage|zip|bin)$', name, re.I
    ):
        sys.exit('Unexpected file: ' + name)
    if name in {'web/icon.png', 'web/camp.webp', 'web/yard.webp', 'web/smithy.webp'}:
        continue
    text = read(name, ref)
    if re.search(r'github_pat_[a-zA-Z0-9_]{20,}|gh[pousr]_[a-zA-Z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|7656119[0-9]{10}|/(?:var/)?home/[^/\s]+/', text):
        sys.exit('Potential private data: ' + name)
    if name != AR and re.search(r'[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]', text + name):
        sys.exit('Use the Arabic language pack: ' + name)
    if name.endswith('.json'):
        json.loads(text)

pack = json.loads(read(AR, ref))
keys = set(pack['strings'])
profiles = json.loads(read('web/data/profiles.json', ref))
translations = pack['forge']
trail = pack['trail']
if set(trail['lessons']) != set(profiles) or any(len(v) != 4 or not all(v) for v in trail['lessons'].values()):
    sys.exit('Incomplete Camp lessons')
if set(trail['drills']) != set(profiles) or any(len(v) != 4 or not all(v) for v in trail['drills'].values()):
    sys.exit('Incomplete training controls')
if not set(profiles) <= set(trail) or not all(trail.values()):
    sys.exit('Incomplete beginner guidance')
for key in re.findall(r'\bt\.(\w+)', read('web/trail.js', ref)):
    if key not in trail:
        sys.exit('Missing simple view translation: ' + key)
for field in ('types', 'tips'):
    if set(translations[field]) != set(profiles) or not all(translations[field].values()):
        sys.exit('Incomplete weapon localization: ' + field)
for key in re.findall(r"""\bt\(\s*['"](\w+)['"]""", read('web/fitting.js', ref)):
    if not translations.get(key):
        sys.exit('Missing fitting room translation: ' + key)
forge = json.loads(read('web/data/forge-art.json', ref))
weapons = json.loads(read('web/data/weapons.json', ref))
if not set(weapons) <= set(forge['art']) or set(forge['art']) != set(forge['sources']):
    sys.exit('Incomplete equipment artwork or credits')
for key, i in forge['art'].items():
    source = forge['sources'][key]
    if not (0 <= i < len(forge['images']) and source['url'].startswith('https://')
            and isinstance(source['shared'], bool) and forge['images'][i].startswith('data:image/webp;base64,')):
        sys.exit('Invalid image or source: ' + key)
print(f"Checked {len(weapons)} weapon facts and {len(forge['art'])} image assignments")
for name in ('web/data/guide.json', 'web/data/library.json', 'web/guide.js', 'desktop/main.cjs'):
    used = set(re.findall(r'(?:@ar:|arabic\(")([\w-]+)', read(name, ref)))
    if used - keys:
        sys.exit(f'Missing keys in {name}: {used - keys}')
for key in re.findall(r'data-text="(\w+)"', read('web/index.html', ref)):
    if not pack['home'].get(key):
        sys.exit('Missing homepage translation: ' + key)
monsters = json.loads(read('web/data/guide.json', ref))['monsters']
if len(set(m['slug'] for m in monsters)) != len(monsters) or not all(any(m['full']) for m in monsters):
    sys.exit('Duplicate or empty monster entry')
if [bump('1.2.3', mode) for mode in ('major', 'minor', 'patch')] != ['2.0.0','1.3.0','1.2.4']:
    sys.exit('Semantic version regression')
print(f'Checked {len(files)} files, {len(keys)} translations, {len(monsters)} monsters')

# Protect the original journal's exact art, not just the number of loaded images.
# New entries are fine. A replacement or removal requires an explicit visual review.


def artwork():
    guide = json.loads(read('web/data/guide.json', ref))
    library = json.loads(read('web/data/library.json', ref))
    inventory = json.loads(read('web/data/inventory-art.json', ref))
    for monster in guide['monsters']:
        for kind in ('icon', 'art'):
            yield f"{kind}/{monster['slug']}", monster[kind]
    for table in ('weps', 'armor'):
        for key, row in guide[table].items():
            yield f'{table}/{key}', row['art']
    for table in ('charmIcons', 'decorationIcons', 'icons', 'carryIcons'):
        for key, url in guide[table].items():
            yield f'{table}/{key}', url
    for key, entry in library['plates'].items():
        yield f'plate/{key}', entry['art']
    for key, table in guide['battles'].items():
        for idx, shot in enumerate(table):
            yield f'battle/{key}/{idx}', shot['art']
    for item in guide['guardianBag']:
        yield 'pouch/' + item['slug'], item['icon']
    for key, entry in library['sourcedNotes'].items():
        if 'image' in entry:
            yield f'note/{key}', entry['image']
    yield 'chatFieldSketch', library['chatFieldSketch']
    yield 'waistCompare', guide['waistCompare']['art']
    yield 'mizutsuneExtra', guide['mizutsuneExtra']['img']
    for key, url in re.findall(r'--([\w-]+):\s*url\((data:image/[^)]+)\)', read('web/guide.css', ref)):
        yield f'book/{key}', url
    for key, idx in inventory['art'].items():
        yield f'inventory/{key}', inventory['images'][idx]


fingerprints = {key: sha256(url.encode()).hexdigest() for key, url in artwork()}
baseline = json.loads(read('tools/journal-art.json', ref))
changed = [key for key, digest in baseline.items() if fingerprints.get(key) != digest]
if changed:
    sys.exit(f'Original journal artwork changed ({len(changed)}): {changed[:5]}')
print(f'Preserved {len(baseline)} journal artwork assignments')
