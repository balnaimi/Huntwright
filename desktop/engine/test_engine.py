"""Offline regression checks. No player export or game installation required."""

import sys
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from engine import _catalog
from planner import plan
from resources import lookup


class EngineTests(unittest.TestCase):
    def test_catalog(self):
        catalog = _catalog()
        self.assertEqual(catalog['art'], {})
        self.assertEqual(catalog['images'], [])
        for table in ('items', 'armor', 'weapons', 'charms', 'jewels', 'bosses'):
            self.assertTrue(set(lookup()[table].values()) <= catalog['info'].keys())
        sources = catalog['sources']
        for note in [*catalog['methods'], *catalog['tickets'].values()]:
            for key in note['sources']:
                self.assertEqual(sources[key - 1]['id'], key)
                self.assertTrue(sources[key - 1]['url'].startswith('https://'))

    def test_builds(self):
        builds = plan({}, {}, {}, 0)
        self.assertEqual(len(builds), 116)
        self.assertEqual(len({b['slug'] for b in builds}), 34)
        self.assertEqual(len({(b['slug'], b['rank'], b['mode']) for b in builds}), len(builds))
        for build in builds:
            self.assertNotEqual(*build['gear'][:2])
            needed = Counter(build['gear'])
            needed.update(n for row in build['fit'] for n in row if n)
            self.assertEqual(build['missing'], dict(needed))
            steps = build['steps']
            self.assertEqual(build['cost'], sum(s['cost'] for s in steps))
            materials = sum((Counter(s['materials']) for s in steps), Counter())
            self.assertEqual(build['materials'], dict(materials))

    def test_owned_loadout(self):
        first = plan({}, {}, {}, None)[0]
        gems = Counter(n for row in first['fit'] for n in row if n)
        owned = plan(Counter(first['gear']), gems, {}, None)[0]
        self.assertEqual(owned['missing'], {})
        self.assertEqual(owned['steps'], [])
        self.assertEqual(owned['cost'], 0)


if __name__ == '__main__':
    unittest.main()
