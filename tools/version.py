"""Manage Huntwright releases. No standalone version duplicated in package files."""
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILE = 'web/release.json'
LOG = 'CHANGELOG.md'
LEVELS = ['major', 'minor', 'patch']


def read(path, ref=None):
    if ref is None:
        return (ROOT / path).read_text(encoding='utf-8')
    return subprocess.check_output(['git', 'show', f'{ref}:{path}'], cwd=ROOT).decode()


def version(ref=None):
    v = json.loads(read(FILE, ref))['version']
    if not re.fullmatch(r'(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}', v):
        raise ValueError('Expected major.minor.patch')
    return v


def bump(v, level):
    parts = list(map(int, v.split('.')))
    i = LEVELS.index(level)
    parts[i] += 1
    return '.'.join(map(str, parts[:i + 1] + [0] * (2 - i)))


def notes(v, log):
    entry = log.split('\n## ')[1]
    header, body = entry.split('\n', 1)
    if not re.fullmatch(r'\[' + re.escape(v) + r'\] - \d{4}-\d{2}-\d{2}', header) or not body.strip():
        raise SystemExit('The first changelog entry must describe the current release')
    datetime.date.fromisoformat(header[-10:])
    return body.strip()


def main(args):
    op, *args = args or ['check']
    ref = '' if op == 'staged' else None
    v, log = version(ref), read(LOG, ref)
    text = notes(v, log)
    if op == 'notes':
        print(text)
    elif op == 'current':
        print(v)
    elif op in LEVELS:
        summary = ' '.join(args).strip()
        if not summary or '\n' in summary:
            raise SystemExit('Give a one-line change summary')
        new = bump(v, op)
        day = datetime.datetime.now(datetime.timezone.utc).date()
        head, tail = log.split('\n## ', 1)
        entry = f'{head}\n## [{new}] - {day}\n\n- {summary}\n\n## {tail}'
        (ROOT / LOG).write_text(entry, encoding='utf-8')
        (ROOT / FILE).write_text(json.dumps({'version': new}) + '\n', encoding='utf-8')
        print(new)
    elif op in ('check', 'staged'):
        if args and args[0].strip('0'):
            base = args[0]
            if not re.fullmatch(r'[0-9a-f]{40}(?:[0-9a-f]{24})?|HEAD', base):
                raise SystemExit('Invalid base revision')
            old = version(base)
            if v not in [bump(old, x) for x in LEVELS]:
                raise SystemExit(f'Bump {old} by one major, minor or patch and update the changelog')
            if not log.endswith('\n## ' + read(LOG, base).split('\n## ', 1)[1]):
                raise SystemExit('Preserve the published changelog')
        print('Version and changelog:', v)
    else:
        raise SystemExit('Use major, minor, patch, current, notes or check')


if __name__ == '__main__':
    main(sys.argv[1:])
