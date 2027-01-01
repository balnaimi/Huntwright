"""Read Huntwright's packaged facts and resolve Arabic labels at runtime."""

import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WEAPONS = (
    'great-sword', 'sword-shield', 'dual-blades', 'long-sword', 'hammer',
    'hunting-horn', 'lance', 'gunlance', 'switch-axe', 'charge-blade',
    'insect-glaive', 'bow', 'heavy-bowgun', 'light-bowgun',
)
ARMOR = ('head', 'chest', 'arms', 'waist', 'legs')


@lru_cache(maxsize=1)
def _translations():
    base = ROOT.parent
    if base.name == 'desktop':  # Source checkout, before staging
        base = base.parent / 'web'
    with (base / 'locales' / 'ar.json').open(encoding='utf-8') as f:
        return json.load(f)['engine']


def text(key, **values):
    template = _translations()[key]
    return template.format(**values) if values else template


def _resolve(value):
    if isinstance(value, dict):
        return {k: _resolve(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_resolve(v) for v in value]
    if isinstance(value, str) and value.startswith('@ar:'):
        return text(value[4:])
    return value


def load(name):
    with (ROOT / 'data' / (name + '.json')).open(encoding='utf-8') as f:
        return _resolve(json.load(f))


@lru_cache(maxsize=1)
def lookup():
    """Shared, read-only ID-to-name tables for both input formats."""
    return load('lookup')
