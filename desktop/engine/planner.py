"""Offline comparison of Huntwright builds. Inventory keys are English names."""

from collections import Counter, defaultdict
from functools import lru_cache
from itertools import product

from resources import ARMOR, load, text


def _recipes(catalog, zenny_only):
    """Only include verified forge and upgrade edges for supported gear."""
    info = catalog['info']
    recipes = defaultdict(list)

    def add(name, previous, cost, materials):
        if not isinstance(cost, int) or cost <= 0:
            raise ValueError('Invalid recipe cost')
        if any(info[n]['kind'] != 'item' or not isinstance(q, int) or q <= 0
               for n, q in materials.items()):
            raise ValueError('Invalid recipe materials')
        recipes[name].append({'name': name, 'from': previous,
                              'action': text('promote' if previous else 'craft'),
                              'cost': cost, 'materials': materials})

    for name, steps in catalog['formulas'].items():
        kind = info[name]['kind']
        if kind not in (*ARMOR, 'great-sword', 'charm') or info[name].get('random'):
            continue
        for step in steps:
            if step['mat'] and (not step['prev'] or info[step['prev']]['kind'] == kind):
                add(name, step['prev'], step['cost'], step['mat'])
    # A missing material list does not imply a free forge. Only these starter
    # items have an independently verified currency-only recipe.
    for name, cost in zenny_only.items():
        add(name, '', cost, {})
    return dict(recipes)


def _check_loadout(build, info, families):
    names, fit = build['gear'], build['fit']
    kinds = ['great-sword', 'great-sword', *ARMOR]
    if len(names) == 8 and names[-1] in families:
        kinds.append('charm')
    if len(names) != len(fit) or [info[n]['kind'] for n in names] != kinds or names[0] == names[1]:
        raise ValueError('Invalid loadout')
    notes = []
    for name, row in zip(names, fit):
        item = info[name]
        base = item['slots']
        slots = build.get('sockets', {}).get(name, base)
        if slots != base:
            notes.append(text('socket_note', label=item['ar']))
        if len(row) != len(slots):
            raise ValueError('Incorrect socket count')
        kind = 'weapon' if item['kind'] == 'great-sword' else 'armor'
        for size, jewel in zip(slots, row):
            if jewel is None:
                continue
            gem = info[jewel]
            if gem['kind'] != 'gem' or gem['forType'] != kind or gem['size'] > size:
                raise ValueError('Incompatible decoration')
    return names, fit, notes


@lru_cache(maxsize=1)
def _catalog():
    guide, catalog = load('builds'), load('catalog')
    families = guide['charmFamilies']
    templates = [_check_loadout(x, catalog['info'], families) for x in guide['loadouts']]
    if guide['encounters'].keys() != catalog['monsters'].keys():
        raise ValueError('Incomplete roster')
    builds = []
    for slug, ranks in guide['encounters'].items():
        if len(ranks) != 2 or not any(ranks):
            raise ValueError('Invalid rank coverage')
        for rank, indices in enumerate(ranks):
            if indices and len(indices) != 2:
                raise ValueError('Missing hunt mode')
            for mode, index in enumerate(indices):
                if not 0 <= index < len(templates):
                    raise ValueError('Invalid loadout reference')
                builds.append((slug, rank, mode, *templates[index]))
    return builds, families, _recipes(catalog, guide['zennyOnly'])


def _paths(target, recipes, spare, visited=()):
    """Yield (consumed inventory name or '', ordered steps) for one copy."""
    if target in visited:
        return
    if spare[target]:
        yield target, ()
    for step in recipes.get(target, ()):
        source = step['from']
        if source:
            for start, steps in _paths(source, recipes, spare, visited + (target,)):
                yield start, steps + (step,)
        else:
            yield '', (step,)


def _choose(missing, recipes, spare, items, zenny):
    """Score whole builds, including fixed armor/charm costs in every route."""
    targets = list(missing.elements())
    options = []
    for target in targets:
        paths = list(_paths(target, recipes, spare))
        # A stock-dependent path can compete with another for the same copy.
        if not any(start == '' for start, _ in paths):
            paths.append((None, ()))  # explicitly unresolved, never a free forge
        options.append(paths)

    best = None
    for combo in product(*options):
        used = Counter(start for start, _ in combo if start)
        if any(count > spare[name] for name, count in used.items()):
            continue
        unknown = [name for name, (start, _) in zip(targets, combo) if start is None]
        steps = [step for _, path in combo for step in path]
        cost = sum(step['cost'] for step in steps)
        materials = Counter()
        for step in steps:
            materials.update(step['materials'])
        shortage = sum(max(0, qty - items.get(name, 0)) for name, qty in materials.items())
        score = (len(unknown), shortage, max(0, cost - zenny) if zenny is not None else 0, cost,
                 sum(materials.values()), len(steps))
        if best is None or score < best:
            best = score
            result = steps, dict(materials), cost, shortage, unknown
    return result


def plan(gear, gems, items, zenny):
    """Compare each recommendation independently against three name Counters and zenny.

    rank: 0 low, 1 high. mode: 0 first hunt, 1 unlocked. Gems must include
    equipped copies. `missing` is before crafting; `materials` and `cost` are
    gross requirements for the selected steps, not deficits. Unresolved recipes
    are flagged in notes and excluded from these partial totals.
    """
    builds, families, recipes = _catalog()
    owned = +Counter(gear)
    decorations = +Counter(gems)
    results = []
    for slug, rank, mode, template, fit, caveats in builds:
        names = template.copy()
        if names[-1] in families:
            names[-1] = next((n for n in families[names[-1]] if owned[n]), names[-1])
        required = Counter(names)
        missing = required - owned
        # Reserve every final piece first, including the sword on the Seikret.
        steps, materials, cost, shortage, unknown = _choose(
            missing, recipes, owned - required, items, zenny)
        needed = Counter(jewel for row in fit for jewel in row if jewel is not None)
        missing.update(needed - decorations)
        notes = caveats.copy()
        for name in unknown:
            notes.append(text('missing_recipe', name=name))
        if shortage:
            notes.append(text('missing_materials', shortage=shortage))
        if zenny is not None and cost > zenny:
            notes.append(text('missing_zenny', amount=cost - zenny))
        results.append({'slug': slug, 'rank': rank, 'mode': mode, 'gear': names,
                        'fit': [row.copy() for row in fit], 'missing': dict(missing),
                        'materials': materials, 'cost': cost,
                        'steps': [dict(step, materials=step['materials'].copy()) for step in steps],
                        'notes': notes, 'uncertain': bool(unknown or caveats)})
    return results