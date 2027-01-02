"""Compile a local, bilingual index from paired public snapshots. See README for inputs."""
import collections
import json
from pathlib import Path
import re
import sys

from lxml import html

ROOT = Path(__file__).resolve().parents[1] / 'web'
source = Path(sys.argv[1])
records, names, notes = {}, {}, {}


def clean(s):
    return ' '.join(re.sub(r'<[^>]+>', '', s or '').split())


def pairs(kind):
    def load(lang):
        data = json.loads((source / f'{lang}-{kind}.json').read_text())
        return {x['id']: x for x in data}
    en, ar = load('en'), load('ar')
    assert en and en.keys() == ar.keys()
    for i, x in en.items():
        assert x.get('gameId') == ar[i].get('gameId')
        yield x, ar[i]


def add(key, category, title, arabic, **fields):
    assert key not in records and title and arabic, key
    names[key] = clean(arabic)
    records[key] = dict(k=category, n=clean(title), **{k: v for k, v in fields.items() if v is not None and v != [] and v != {}})
    return records[key]


def note(key, en, ar):
    if en and ar:
        records[key]['text'] = list(map(clean, en))
        notes[key] = list(map(clean, ar))
        assert len(en) == len(ar)


def ref(prefix, obj):
    return prefix + str(obj['id']) if obj else None


def mats(items):
    return [[ref('i', x['item']), x['quantity']] for x in items]


def skills(x):
    return [[ref('s', r['skill']), r['level']] for r in x['skills']]


for x, a in pairs('monsters'):
    add(ref('m', x), 'Monsters', x['name'], a['name'], places=[ref('l', y) for y in x['locations']])
for x, a in pairs('items'):
    key = ref('i', x)
    add(key, 'Items', x['name'], a['name'], rarity=x['rarity'], carry=x['carryLimit'], value=x['value'],
        mix=[[r['amount'], [ref('i', v) for v in r['inputs']]] for r in x['recipes']])
    if x['description']:
        note(key, [x['description']], [a['description']])
for x, a in pairs('locations'):
    key = ref('l', x)
    add(key, 'Locations', x['name'], a['name'], zones=x['zoneCount'])
    camps = {c['id']: c['name'] for c in a['camps']}
    unique = {c['name']: camps[c['id']] for c in x['camps']}
    note(key, unique.keys(), unique.values())
for x, a in pairs('missions'):
    key = ref('q', x)
    o, rewards = x['objective'] or {}, x['rewards'] or {}
    target = o.get('target') or {}
    drops = [[ref('i', r['item']), r['chance'], r['amount']] for r in rewards.get('items', [])]
    add(key, 'Quests', x['title'], a['title'], kind=x['kind'], stars=x.get('level'),
        minutes=x.get('timeLimitMinutes'), objective=o.get('kind'), z=rewards.get('zenny') or None,
        places=[ref('l', o['location'])] if o.get('location') else [],
        targets=[ref('m', target['monster'])] if target.get('monster') else [], count=target.get('count'), rewards=[list(row) for row in dict.fromkeys(map(tuple, drops))])
    if x.get('tasks'):
        tasks = {t['id']: t['label'] for t in a['tasks']}
        note(key, [t['label'] for t in x['tasks']], [tasks[t['id']] for t in x['tasks']])
for x, a in pairs('skills'):
    key = ref('s', x)
    add(key, 'Skills', x['name'], a['name'], kind=x['kind'])
    def levels(skill):
        return [' · '.join(filter(None, [str(r['setPiecesRequired'] or r['level']), r['name'], r['description']]))
                for r in sorted(skill['ranks'], key=lambda v: v['level'])]
    note(key, levels(x), levels(a))
for x, a in pairs('weapons'):
    f, recipes = x['crafting'], []
    if f['craftingMaterials']:
        recipes.append([None, f['craftingZennyCost'], mats(f['craftingMaterials'])])
    if f['previous']:
        recipes.append([ref('w', f['previous']), f['upgradeZennyCost'], mats(f['upgradeMaterials'])])
    add(ref('w', x), 'Weapons', x['name'], a['name'], rarity=x['rarity'], kind=x['kind'],
        attack=x['damage']['display'], raw=x['damage']['raw'], affinity=x['affinity'], slots=x['slots'],
        elements=[[s.get('element') or s.get('status'), s['damage']['display']] for s in x['specials'] if not s['hidden']],
        skills=skills(x), recipes=recipes)
for x, a in pairs('armor-sets'):
    add(ref('g', x), 'Armor sets', x['name'], a['name'],
        skills=[[ref('s', x[t]), None] for t in ('setBonusSkill', 'groupBonusSkill') if x[t]])
for x, a in pairs('armor'):
    f = x['crafting']
    add(ref('a', x), 'Armor', x['name'], a['name'], rarity=x['rarity'], kind=x['kind'], rank=x['rank'],
        group=ref('g', x['armorSet']), slots=x['slots'], defense=x['defense']['base'], res=x['resistances'],
        skills=skills(x), recipes=[[None, f['zennyCost'], mats(f['materials'])]] if f['materials'] else [])
for x, a in pairs('charms'):
    prev = None
    titles = {r['id']: r['name'] for r in a['ranks']}
    for r in sorted(x['ranks'], key=lambda t: t['level']):
        f, key = r['crafting'], ref('c', r)
        add(key, 'Charms', r['name'], titles[r['id']], rarity=r['rarity'], skills=skills(r),
            recipes=[[prev, f['zennyCost'], mats(f['materials'])]] if f and f['materials'] else [])
        prev = key
for x, a in pairs('decorations'):
    add(ref('d', x), 'Decorations', x['name'], a['name'], rarity=x['rarity'], kind=x['kind'], slots=[x['slot']], skills=skills(x))


def page(stem):
    return html.fromstring((source / (stem + '.html')).read_text())


def text(el):
    return ' '.join(el.text_content().split())


def cells(row):
    return list(map(text, row.xpath('./td')))


def tables(kind):
    def rows(lang):
        return page(lang + '-' + kind).xpath('//tr[td]')
    return enumerate(zip(rows('en'), rows('ar'), strict=True))


index = {r['n']: k for k, r in records.items() if k[0] in 'mi'}
for path in sorted(source.glob('en-small*.json')):
    x = json.loads(path.read_text())
    a = json.loads(path.with_name('ar-' + path.name[3:]).read_text())
    assert x['id'] == a['id'] and x['gameId'] == a['gameId']
    key = ref('m', x)
    index[x['name']] = key
    drops = [[ref('i', r['item']), c['rank'], c['kind'], c['chance'], c['quantity']]
             for r in x['rewards'] for c in r['conditions']]
    add(key, 'Small monsters', x['name'], a['name'], drops=drops, places=[ref('l', y) for y in x['locations']])
    note(key, [x['description']], [a['description']])
assert len([r for r in records.values() if r['k'] == 'Small monsters']) == 21
for i, (en, ar) in tables('monsters'):
    name = cells(en)[1]
    if name not in index:
        assert name == 'High Purrformance Barrel Puncher'
        add('b' + str(i), 'Training', name, cells(ar)[1])

for i, (en, ar) in tables('quests'):
    title, title_ar = [cells(row)[0].partition('] ')[2] for row in (en, ar)]
    targets = list(dict.fromkeys(index[text(m)] for m in en.xpath('.//a[contains(@href,"/data/monsters/")]') if text(m)))
    stars = int(re.search(r'(\d+)★', cells(en)[0])[1])
    match = next((r for r in records.values() if r['k'] == 'Quests' and r['n'] == title and r.get('stars') == stars), None)
    if title == 'Repel the':
        # The public list omits the variable monster name. Do not invent a title.
        continue
    if match:
        match['encounters'] = [m for m in targets if m not in match.get('targets', [])]
    elif title and title_ar:
        add('u' + str(i), 'Quests', title, title_ar, stars=stars, encounters=targets,
            kind='assignment' if 'Assignments' in cells(en)[0] else 'optional')
for category, prefix, kind in [('Food skills', 'f', 'food-skills'), ('Awards', 't', 'awards'), ('Kinsects', 'k', 'kinsects')]:
    for i, (en, ar) in tables(kind):
        key = prefix + str(i)
        v, a = cells(en), cells(ar)
        add(key, category, v[0], a[0])
        if kind == 'kinsects':
            def stats(row):
                keys = ['Attack type', 'Powder', 'Power', 'Speed', 'Stamina', 'Powder effect']
                return dict(zip(keys, row[1:], strict=True))
            records[key]['stats'] = stats(v)
        else:
            note(key, v[1:], a[1:])
for category, prefix, kind in [('Palico weapons', 'p', 'palico-weapons'), ('Palico armor', 'h', 'palico-armor')]:
    for i, (en, ar) in tables(kind):
        doc = page(kind + str(i))
        title = cells(en)[1]
        assert text(doc.xpath('//h2')[0]) == title, title
        stats = dict(cells(r) for r in doc.xpath('//tr[td]'))
        if 'Attack' in stats:
            stats['Melee'], stats['Ranged'] = re.findall(r'\d+', stats.pop('Attack'))
            if stats['Element'] == 'None 0':
                del stats['Element']
        add(prefix + str(i), category, title, cells(ar)[1], stats=stats)

locale = ROOT / 'locales/ar.json'
pack = json.loads(locale.read_text())
places = {r['n']: k for k, r in records.items() if r['k'] == 'Locations'}
events = json.loads(Path(__file__).with_name('atlas_events.json').read_text())
for i, (name, place, hr, monsters, reward) in enumerate(events):
    arena = name.startswith('Arena:')
    add('e' + str(i), 'Quests', name, pack['atlasEvents'][name], kind='arena' if arena else 'event',
        hr=hr or None, places=[places[place]] if place else [], encounters=[index[n] for n in monsters],
        featured=[index[reward]] if reward else [], stars={'Arena: Chatacabra': 4, 'Arena: Rathian': 5,
        "It's Darker Than You Think": 8}.get(name))
for item, method in {
    'Commission Ticket': 'Check General Goods at the Support Ship when it arrives. Stock rotates.',
    'Sild Cotton': 'Check item trades with Ren in Sild or Gawdygog at the Wudwud Hideout. Gawdygog may ask for 10 Ancient Wyvern Coins.',
    'Blossomdance Ticket': 'During Blossomdance, check daily login bonuses and daily limited bounties. This is a crafting ticket, not a meal voucher.',
    'Flamefete Ticket': 'During Flamefete, check daily login bonuses and daily limited bounties. This is a crafting ticket, not a meal voucher.',
    'Dreamspell Ticket': 'During Dreamspell, check daily login bonuses and daily limited bounties. This is a crafting ticket, not a meal voucher.',
    'Lumenhymn Ticket': 'During Lumenhymn, check daily login bonuses and daily limited bounties. This is a crafting ticket, not a meal voucher.'}.items():
    records[index[item]]['obtain'] = method

# Keep editor references out of the runtime payload. Validate both the ID and
# the English name so a changed source index cannot redirect an item silently.
acquisition = json.loads(Path(__file__).with_name('atlas_acquisition.json').read_text())
for key, row in acquisition.items():
    item = records[key]
    assert item['k'] == 'Items' and item['n'] == row['name'] and 'obtain' not in item, key
    assert row['sources'] and all(url.startswith('https://') for url in row['sources']), key
    field = row['type']
    assert field in {'obtain', 'supply', 'bonus', 'unverified', 'past'}, key
    assert row['note'] and pack['atlasUI'][row['note']], key
    item[field] = row['note']
    if row.get('via'):
        assert key not in row['via'] and all(target in records for target in row['via']), key
        item['via'] = row['via']

print(len(records), collections.Counter(r['k'] for r in records.values()))
pack['atlasNames'], pack['atlasNotes'] = names, notes
(ROOT / 'data/atlas.json').write_text(json.dumps(records, ensure_ascii=False, separators=(',', ':')) + '\n')
locale.write_text(json.dumps(pack, ensure_ascii=False, indent=2) + '\n')
