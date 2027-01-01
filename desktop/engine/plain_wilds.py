"""Map a user-provided plaintext ree-save-json v1 Wilds export to the journal.
No game access, binary parsing or account fields. Unknown formats fail closed.
"""

import unicodedata
from collections import defaultdict

from resources import lookup


def require(condition):
    if not condition:
        raise ValueError('Invalid Wilds export')


def array(parent, key, limit=20000):
    xs = parent[key]
    require(type(xs) is list and len(xs) <= limit)
    return xs


def name_of(slot):
    raw = slot['_BasicData']['CharName']
    require(isinstance(raw, str))
    return ''.join(c for c in raw[:64] if not unicodedata.category(c).startswith('C')
                   and c not in '<>&').strip()


def hunters(doc):
    require(doc['format'] == 'ree-save-json' and type(doc['format_version']) is int
            and doc['format_version'] == 1 and doc['game'] == 'MH Wilds')
    roots = [o for o in array(doc, 'roots', 32)
             if isinstance(o, dict) and o.get('__type') == 'app.savedata.cUserSaveData']
    require(len(roots) == 1)
    slots = array(roots[0], '_Data', 3)
    result = {}
    for index, slot in enumerate(slots, 1):
        require(slot['Active'] in (0, 1))
        if not slot['Active']:
            continue
        require(slot['__type'] == 'app.savedata.cUserSaveParam'
                and type(slot['PlayTime']) is int and slot['PlayTime'] > 0)
        result[index] = slot
    require(result)
    return result


def export(slot, number, mtime):
    rows = defaultdict(list)
    tables = lookup()
    pet_ids = {name: int(code) for code, name in tables['petSeries'].items()}

    def enum(table, key):
        return key if type(key) is int else table[key]

    def add(tag, *vals):
        rows[tag].append(list(vals))

    def positive(rec):
        require(type(rec['Num']) is int and rec['Num'] >= 0)
        return rec['Num'] > 0

    def index(obj):
        return array(obj, 'Index', 15)

    equipment, items = slot['_Equip'], slot['_Item']
    gear = array(equipment, '_EquipBox')
    gems = array(equipment, '_AccessoryBox')
    box = array(items, '_BoxItem')
    add('START', 1, slot['PlayTime'], slot['_Story']['ProgressId'], len(gear), len(gems), len(box))
    add('NOW', *index(equipment['_EquipIndex']))
    for i, obj in enumerate(gear):
        cat = obj['Category_Gender']
        if 0 <= cat < 128:
            add('EQ', i, cat, *(obj[f'FreeVal{j}'] for j in range(6)), obj['GrindingNum'],
                *array(obj, 'EquipmentAccessoryIdArray', 3), *array(obj, 'BowgunCustomizeId', 4))
    for i, gem in enumerate(gems):
        if positive(gem):
            add('GEM', i, enum(tables['jewelIds'], gem['ID']), gem['Num'])
    for field in ('_BoxItem', '_PouchItem', '_PouchShell'):
        for item in array(items, field):
            if positive(item):
                add(field[1:].upper(), item['ItemIdFixed'], item['Num'])
    for obj in array(equipment, '_ArtianPartsBox'):
        if positive(obj):
            fields = ('Type', 'Performance', 'Rare', 'Bonus')
            add('ART', *(obj[field + '_FixedId'] for field in fields), obj['Num'])
    for i, obj in enumerate(array(equipment, '_EquipMySet', 1000)):
        state = obj['_MysetParam']
        if not state['IsEmpty']:
            add('SET', i, *index(state['_EquipIndex']))
            for j, piece in enumerate(array(obj, '_MysetEquipWork', 32)[:8]):
                add('SETDEC', i, j, *array(piece, 'EquipmentAccessoryIdArray', 3))
    report = slot['_EnemyReport']
    reports = (
        ('BOSS', '_Boss', 'SlayingNum CaptureNum MixSize MaxSize'),
        ('SMALL', '_Zako', 'SlayingNum'),
        ('ANIMAL', '_Animal', 'CaptureNum'),
        ('FISH', '_AnimalFishing', 'CaptureNum MaxSize MaxWeight'),
    )
    for tag, field, columns in reports:
        fields = columns.split()
        for obj in array(report, field):
            if any(obj[key] > 0 for key in fields if key.endswith('Num')):
                add(tag, obj['FixedId'], *(obj[k] for k in fields))
    quests = slot['_HunterProfile']['_QuestClearCounter']
    for obj in array(quests, '_ClearNumPerStage'):
        if positive(obj):
            add('AREA', obj['StageFixedId'], obj['Num'])
    for obj in array(quests, '_ClearNumPerCategory'):
        if positive(obj):
            add('QUEST', obj['CategoryFixedId'], obj['Num'],
                *array(obj, 'MainWeaponUseNum', 16), *array(obj, 'SubWeaponUseNum', 16))
    add('PETNOW', *index(equipment['_OtEquipIndex']))
    for i, obj in enumerate(array(equipment, '_OtEquipBox')):
        cat = obj['Category']
        if isinstance(cat, str):
            cat = {'WEAPON': 0, 'HELM': 1, 'BODY': 2, 'MAX': 3}[cat]
        series = enum(pet_ids, obj['Series'])
        if cat >= 0 and series >= 0:
            add('PET', i, cat, series)
    for i, bag in enumerate(array(slot['_ItemMySet'], '_Data', 1000)):
        for obj in array(bag, '_PouchItem', 128):
            if positive(obj):
                add('POUCHSET', i, obj['ItemIdFixed'], obj['Num'])
    for i, npc in enumerate(array(slot['_Collection'], '_CollectionNPC', 200)):
        for obj in array(npc, '_CollectionItem', 200):
            if positive(obj):
                add('HARVEST', i, npc['NPCFixedId'], obj['ItemIdFixed'], obj['Num'])
    counts = {tag: len(v) for tag, v in rows.items()}
    profile = {'slot': number, 'name': name_of(slot)}
    for field, key in [('Money', 'zenny'), ('Point', 'points'), ('LuckyTicket', 'vouchers')]:
        value = slot['_BasicData'].get(field)
        if isinstance(value, dict):
            value = value.get('real_value')
        if type(value) is int and 0 <= value < 2**32:
            profile[key] = value
    return dict(format='hunter-journal/1', exported=mtime, rows=dict(rows),
                total=sum(counts.values()), counts=counts), profile