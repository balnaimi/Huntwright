"""Read a plaintext export on stdin and return a validated journal on stdout."""

import datetime
import json
import sys
import time
from pathlib import Path

# In isolated mode Python omits the script directory from the module path.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from engine import compare, normalize
from plain_wilds import export, hunters, name_of

WIDTHS = dict(START=6, NOW=15, EQ=16, GEM=3, BOXITEM=2, POUCHITEM=2, POUCHSHELL=2,
              ART=5, SET=16, BOSS=5, SMALL=2, ANIMAL=2, FISH=4, AREA=2, QUEST=34,
              PETNOW=15, PET=3, SETDEC=5, POUCHSET=3, HARVEST=4)
QUANTITIES = {'GEM', 'BOXITEM', 'POUCHITEM', 'POUCHSHELL', 'ART', 'POUCHSET', 'HARVEST'}
COUNTERS = {'QUEST', 'AREA', 'BOSS', 'SMALL', 'ANIMAL', 'FISH'}


def check(condition):
    if not condition:
        raise ValueError('Invalid export')


def decode(doc, profile=None):
    check(doc['format'] == 'hunter-journal/1')
    rows, stamp = doc['rows'], doc['exported']
    check(type(stamp) is int and 1700000000 < stamp <= time.time() + 300)
    check(type(rows) is dict and rows.keys() <= WIDTHS.keys())
    check(rows.keys() >= {'START', 'NOW', 'EQ', 'BOXITEM', 'PETNOW'})
    check(doc['counts'] == {k: len(v) for k, v in rows.items()})
    check(doc['total'] == sum(map(len, rows.values())) <= 55000)
    for tag, entries in rows.items():
        check(isinstance(entries, list) and 0 < len(entries) <= 20000)
        for row in entries:
            check(type(row) is list and len(row) == WIDTHS[tag])
            check(all(type(x) is int and -2**31 <= x < 2**32 for x in row))
            if tag in QUANTITIES:
                check(0 < row[-1] < 10000000)
            if tag in COUNTERS:
                check(min(row[1:]) >= 0)
    check(len(rows['START']) == len(rows['NOW']) == len(rows['PETNOW']) == 1)
    active, play, _, eq, gems, box = rows['START'][0]
    check(active == 1 and play > 0 and len(rows['EQ']) <= eq)
    check(len(rows.get('GEM', [])) <= gems and len(rows['BOXITEM']) <= box)
    check(all(0 <= x[0] < eq for x in rows['EQ']) and rows['NOW'][0][0] >= 0)
    for tag in ('GEM', 'AREA', 'QUEST'):
        rows.setdefault(tag, [])
    check(len(rows.get('SETDEC', [])) == len(rows.get('SET', [])) * 8)
    when = datetime.datetime.fromtimestamp(stamp, datetime.timezone.utc).astimezone()
    result = normalize(rows, when.isoformat(timespec='seconds'))
    if profile is not None:
        result['profile'] = profile
    compare(result)
    check(all(n in result['info'] for k in ('box', 'pouch', 'ammo', 'free', 'mounted')
              for n in result[k]))
    encoded = json.dumps(result, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    return encoded.replace('<', r'\u003c').encode('utf-8')


def main():
    check(__debug__)
    limit = 96 * 1024 * 1024
    data = sys.stdin.buffer.read(limit + 1)
    size = len(data)
    check(0 < size <= limit)
    doc = json.loads(data)
    del data
    if doc.get('format') != 'ree-save-json':
        check(size <= 4000000)
        return decode(doc)

    # The timestamp is the file modification time, not a game save time.
    active = hunters(doc)
    stamp, choice = int(sys.argv[1]), int(sys.argv[2])
    if not choice and len(active) > 1:
        names = [dict(slot=i, name=name_of(s), hours=s['PlayTime'] // 3600)
                 for i, s in active.items()]
        return b'SLOTS:' + json.dumps(names, ensure_ascii=True).encode('ascii')
    choice = choice or next(iter(active))
    snapshot, profile = export(active[choice], choice, stamp)
    del active, doc
    return b'REE:' + decode(snapshot, profile)


if __name__ == '__main__':
    try:
        sys.stdout.buffer.write(main())
    except Exception as err:
        # Never include input values, paths or traceback details in diagnostics.
        print('Unsupported or incomplete export:', type(err).__name__, file=sys.stderr)
        sys.exit(2)
