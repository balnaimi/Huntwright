"""Normalize validated journal rows against the offline Huntwright catalog."""

from collections import Counter, defaultdict

from planner import plan
from resources import ARMOR, WEAPONS, load, lookup, text


def _catalog():
    # Fresh objects: the journal can add observed skill names and upgraded slots.
    result = load('catalog')
    result.update(load('research'), art={}, images=[], issues=[])
    uses = defaultdict(list)
    for name, item in result['info'].items():
        for amount, ingredients in item.get('recipes', []):
            for material, quantity in Counter(ingredients).items():
                uses[material].append([name, quantity, text('combine', amount=amount)])

    # Rebuild the reverse material index instead of shipping each recipe twice.
    # Preserve the journal's display order: armor, weapons, then charms.
    formulas = result['formulas']
    for name in sorted(formulas, key=lambda n: result['info'][n]['kind'] == 'charm'):
        kind = result['info'][name]['kind']
        for step in formulas[name]:
            step['action'] = text('upgrade' if step['prev'] else 'craft')
            action = 'upgrade' if step['prev'] else 'forge'
            if kind in ARMOR:
                action = 'armor'
            elif kind == 'charm':
                action = 'charm'
            for material, quantity in step['mat'].items():
                uses[material].append([name, quantity, text(action)])
    result['uses'] = uses
    return result


def _equipment(rows, result, ids):
    def jewel(number):
        return None if number < 0 else ids['jewels'][str(number)]

    gear, pieces = [], {}
    mounted, free = Counter(), Counter()
    for index, category, first, second, element, _, _, _, grind, *fields in rows['EQ']:
        gems = [jewel(x) for x in fields[:3]]
        mounted.update(g for g in gems if g)
        key = f'{first}:{second}'
        extra = {}
        if category == 13:
            name = ids['weapons'][key]
            if grind:
                extra['grind'] = grind
            if element and str(element) in ids['elements']:
                extra['element'] = ids['elements'][str(element)][1]
        elif category in (0, 1):
            name = ids['armor'][key]
            extra['style'] = category
        elif category == 21:
            name = ids['charms'][key]
            if result['info'][name]['random']:
                roll = {}
                for value in fields[3:6]:
                    if value <= 0:
                        continue
                    level, skill_id = divmod(value, 1000)
                    skill, label = ids['skills'][str(skill_id)]
                    roll[skill] = level
                    result['skills'].setdefault(skill, dict(ar=label, levels={}))
                extra['roll'] = roll
        elif category == 37:
            name, label = ids['kinsects'][str(first)]
            result['info'][name] = dict(ar=label, kind='kinsect', skills={}, slots=[])
        else:
            raise ValueError('Unknown equipment category')
        if index in pieces:
            raise ValueError('Duplicate equipment index')
        piece = dict(i=index, n=name, g=gems, **extra)
        gear.append(piece)
        pieces[index] = piece

    for _, number, quantity in rows['GEM']:
        free[jewel(number)] += quantity
    current = [None if i == -1 else pieces[i] for i in rows['NOW'][0][:8]]
    # Saved presets reference existing gear. Never count these jewels as stock.
    fittings = {(i, j): [jewel(n) for n in gems]
                for i, j, *gems in rows.get('SETDEC', [])}
    sets = []
    for index, *slots in rows.get('SET', []):
        saved = [dict(i=s, n=pieces[s]['n'], g=fittings.get((index, j), []))
                 if s in pieces else None for j, s in enumerate(slots[:8])]
        sets.append([index, saved])
    result.update(gear=gear, mounted=mounted, free=free, current=current, sets=sets)


def _inventory(rows, result, ids):
    items = ids['items']

    def quantities(tag):
        counts = Counter()
        for item, qty in rows.get(tag, []):
            counts[items[str(item)]] += qty
        return counts

    bags, harvest = defaultdict(Counter), defaultdict(Counter)
    for index, item, qty in rows.get('POUCHSET', []):
        bags[index + 1][items[str(item)]] += qty
    for _, npc, item, qty in rows.get('HARVEST', []):
        harvest[ids['collectors'][str(npc)]][items[str(item)]] += qty
    artian = Counter()
    for part, element, rare, bonus, qty in rows.get('ART', []):
        key = (ids['rarities'][str(rare)], *ids['parts'][str(part)],
               *ids['elements'][str(element)], *ids['bonuses'][str(bonus)])
        artian[key] += qty
    result.update(box=quantities('BOXITEM'), pouch=quantities('POUCHITEM'),
                  ammo=quantities('POUCHSHELL'), bags=bags, harvest=harvest,
                  artian=[[*k, v] for k, v in sorted(artian.items(), reverse=True)])


def _records(rows, result, ids):
    hunts = {}
    for tag in ('BOSS', 'SMALL', 'FISH', 'ANIMAL'):
        records = []
        for number, count, *rest in rows.get(tag, []):
            if tag == 'BOSS':
                name = ids['bosses'][str(number)]
            else:
                name, label = ids['enemies'][str(number)]
                result['info'].setdefault(name, dict(ar=label))
            records.append([name, count, *rest])
        hunts[tag] = sorted(records, key=lambda row: -row[1])

    quests, main, reserve = [], Counter(), Counter()
    for number, count, *uses in rows['QUEST']:
        quests.append([ids['quests'][str(number)], count])
        for i, kind in enumerate(WEAPONS):
            main[kind] += uses[i]
            reserve[kind] += uses[i + 16]
    areas = [[ids['areas'][str(n)], q] for n, q in rows['AREA']]
    if sum(q for _, q in areas) != sum(q for _, q in quests):
        raise ValueError('Inconsistent quest totals')

    pets = []
    for index, category, series in rows.get('PET', []):
        if category not in (0, 1, 2) or not series:
            continue
        if category == 0:
            label = ids['petWeapons'][str(series)]
        else:
            kind = text('helmet' if category == 1 else 'armor')
            label = [f'#{series}', kind + ' · ' + ids['petSeries'][str(series)]]
        pets.append([index, category, *label, index in rows['PETNOW'][0][:3]])
    result.update(hunts=hunts, quests=quests, main=main, reserve=reserve, areas=areas, pets=pets)


def normalize(rows, timestamp):
    result, ids = _catalog(), lookup()
    result.update(time=timestamp, play=rows['START'][0][1])
    _equipment(rows, result, ids)
    _inventory(rows, result, ids)
    _records(rows, result, ids)
    return result


def _validate_slots(result, build):
    # Infer an upgraded layout only from an observed jewel larger than the base
    # limit on that exact piece. A high hunter rank alone proves nothing.
    layouts = {'Kut-Ku Helm α': ([2, 1, 1], 121), 'Mizutsune Braces α': ([2, 1], 122)}
    confirmed, resolved = [], set()
    info = result['info']
    for name, row in zip(build['gear'], build['fit']):
        if name not in layouts:
            continue
        sizes, source = layouts[name]
        base = info[name]['slots']
        if len(row) <= len(base) or len(row) > len(sizes):
            continue
        observed = any(x['n'] == name and any(g and info[g]['size'] > max(base) for g in x['g'])
                       for x in result['gear'])
        if not observed or any(g and info[g]['size'] > s for g, s in zip(row, sizes)):
            continue
        confirmed.append([name, sizes, source])
        info[name].update(upgrade=sizes, upgradeSource=source)
        resolved.add(text('socket_note', label=info[name]['ar']))
    build['confirmedSlots'] = confirmed
    if resolved:
        build['notes'] = [note for note in build['notes'] if note not in resolved]
        warnings = {text('missing_recipe', name=n) for n in build['missing']}
        warnings.update(text('socket_note', label=info[n]['ar']) for n in build['gear'])
        build['uncertain'] = any(note in warnings for note in build['notes'])


def _alternative(result, build, gems, demand):
    # Keep the original fitting. Only suggest an available skill superset on
    # a fire sword; never spend a jewel already needed elsewhere in the set.
    name, alt = 'Focus Jewel III [3]', 'Focus/Blaze Jewel [3]'
    if build['missing'].get(name) != 1 or gems[alt] <= demand[alt]:
        return
    wanted, other = result['info'][name], result['info'][alt]
    if other['forType'] != wanted['forType'] or other['size'] > wanted['size']:
        return
    if any(other['skills'].get(k, 0) < q for k, q in wanted['skills'].items()):
        return
    for j, sword in enumerate(build['gear'][:2]):
        if name in build['fit'][j] and any(k == 'fire' for k, _ in result['info'][sword]['specials']):
            mounted = any(x['n'] == sword and alt in x['g'] for x in result['gear'])
            build['alternate'] = dict(on=sword, old=name, new=alt, inPlace=mounted)
            return


def compare(result):
    gear = Counter(x['n'] for x in result['gear'])
    gems = Counter(result['free']) + Counter(result['mounted'])
    money = result.get('profile', {}).get('zenny')
    builds = plan(gear, gems, Counter(result['box']), money)
    peak, gem_peak = Counter(), Counter()
    for build in builds:
        demand = Counter(n for row in build['fit'] for n in row if n)
        if any(build['missing'].get(n, 0) != max(q - gems[n], 0) for n, q in demand.items()):
            raise ValueError('Invalid decoration counts')
        materials = sum((Counter(s['materials']) for s in build['steps']), Counter())
        if (sum(s['cost'] for s in build['steps']) != build['cost']
                or materials != Counter(build['materials'])):
            raise ValueError('Invalid recipe totals')
        _validate_slots(result, build)
        _alternative(result, build, gems, demand)
        if build['rank'] == build['mode'] == 1:
            peak |= Counter(build['materials'])
        gem_peak |= demand
    result.update(builds=builds, peak=peak, gemPeak=gem_peak)
