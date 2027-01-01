#!/usr/bin/env python3
"""Package build/app on Linux x86_64 with Python 3.10+, Wine, ImageMagick and squashfs-tools.

Run python tools/package.py --cache PATH (offline). Add --download to fetch
missing inputs. Set WINE to a Wine executable if it is not on PATH. Leave
WINEPREFIX unset for a disposable prefix, or supply a new, empty directory
outside the project. Never point it at an existing Wine installation.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import tempfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ELECTRON = '45.8.3'
PYTHON = '3.13.12'
BASE = f'https://github.com/electron/electron/releases/download/v{ELECTRON}/electron-v{ELECTRON}'
INPUTS = {
    'linux.zip': (f'{BASE}-linux-x64.zip',
                  '274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c'),
    'win32.zip': (f'{BASE}-win32-x64.zip',
                  'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600'),
    'py.zip': (f'https://www.python.org/ftp/python/{PYTHON}/python-{PYTHON}-embed-amd64.zip',
               '76f238f606250c87c6beac75dccd35ee99070a13490555936abb6cb64ecce3d0'),
    'rcedit.exe': ('https://github.com/electron/rcedit/releases/download/v2.0.0/rcedit-x64.exe',
                   '3e7801db1a5edbec91b49a24a094aad776cb4515488ea5a4ca2289c400eade2a'),
    # The upstream continuous asset can change. Fail closed; keep the verified copy.
    'runtime': ('https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-x86_64',
                '617aa77314d57c8b8e4fae9c3f0b35af7b30d5529cb69e98f64f92510ed98a46'),
}

# https://github.com/AppImage/type2-runtime/blob/fedfad5/LICENSE
APPIMAGE_LICENSE = '''MIT License

Copyright (c) 2004-23 probonopd

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The AppImage runtime executable contains statically linked code from
the following third party libraries, which are licensed under
the following terms:

* musl libc, licensed under the terms of
  https://git.musl-libc.org/cgit/musl/tree/COPYRIGHT
* libfuse, licensed under the terms of
  https://github.com/libfuse/libfuse/blob/master/LGPL2.txt
* squashfuse, licensed under the terms of
  https://github.com/vasi/squashfuse/blob/master/LICENSE
* libzstd, licensed under the terms of
  https://github.com/facebook/zstd/blob/dev/LICENSE
* zlib, licensed under the terms of
  https://zlib.net/zlib_license.html
'''

# Review new public payload names here rather than copying an unchecked tree.
FILES = set('''package.json guide.html icon.png main.cjs preload.cjs resources.js release.json
    forge.js fitting.js trail.js atlas.js data/atlas.json camp.webp yard.webp smithy.webp data/forge-art.json data/forge.json
    guide.js guide.css data/guide.json data/library.json data/inventory-art.json locales/ar.json HunterJournal.lua NOTICE.md
    engine/engine.py engine/importer.py engine/planner.py engine/plain_wilds.py engine/resources.py
    engine/data/builds.json engine/data/catalog.json engine/data/lookup.json engine/data/research.json'''.split())
SENSITIVE = re.compile(
    rb'-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_|gh[pousr]_[a-z0-9]{30,}|(?-i:\bAKIA[A-Z0-9]{16}\b)'
    rb'|(?:password|secret|token|api[_-]?key)["\']?\s*[:=]\s*["\'][^"\']+["\']'
    rb'|(?:^|["\'\s])(?:file:/+|[/\\](?:var[/\\]mnt|mnt|media|tmp|root)[/\\])'
    rb'|[/\\](?:home|Users)[/\\]+[\w.-]+[/\\]|\b7656119[0-9]{10}\b', re.I)


def snapshot(dest):
    src = ROOT / 'build/app'
    if src.parent.is_symlink() or src.is_symlink() or not src.is_dir():
        raise ValueError('Expected a real build/app directory')
    for path in sorted(src.rglob('*')):
        name = path.relative_to(src).as_posix()
        mode = path.lstat().st_mode
        if stat.S_ISDIR(mode) and name in {'engine', 'engine/data', 'data', 'locales'}:
            continue
        if not stat.S_ISREG(mode) or name not in FILES:
            raise ValueError(f'Unexpected payload entry: {name}')
        data = path.read_bytes()
        if SENSITIVE.search(data):
            raise ValueError(f'Possible private material in {name}')
        if name == 'icon.png':
            if not data.startswith(b'\x89PNG\r\n\x1a\n'):
                raise ValueError('Invalid icon.png')
        elif name in {'camp.webp', 'yard.webp', 'smithy.webp'}:
            if not data.startswith(b'RIFF') or data[8:12] != b'WEBP':
                raise ValueError(f'Invalid WebP: {name}')
        elif b'\0' in data or (name != 'locales/ar.json' and re.search(r'[\u0600-\u06ff]', data.decode('utf-8'))):
            raise ValueError(f'Unexpected payload text in {name}')
        target = dest / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    pkg = json.loads((dest / 'package.json').read_bytes())
    main = pkg.get('main', '').removeprefix('./')
    if pkg.get('name') != 'huntwright' or main not in ('main.cjs', 'main.js'):
        raise ValueError('Expected huntwright package with a desktop entry point')
    for name in FILES:
        if not (dest / name).exists():
            raise ValueError(f'Missing payload entry: {name}')
    version = pkg.get('version', '')
    pattern = r'(\d{1,5})\.(\d{1,5})\.(\d{1,5})(?:-[\w.-]+)?(?:\+[\w.-]+)?'
    match = re.fullmatch(pattern, version, re.ASCII)
    if not match or any(int(n) > 65535 for n in match.groups()):
        raise ValueError('Invalid package version')
    return version


def digest(path):
    value = hashlib.sha256()
    with path.open('rb') as src:
        for block in iter(lambda: src.read(1024 * 1024), b''):
            value.update(block)
    return value.hexdigest()


def inputs(cache, work, download):
    if cache.is_relative_to(ROOT):
        raise ValueError('Use an external runtime cache')
    for name, (url, expected) in INPUTS.items():
        src, dest = cache / name, work / name
        if src.is_symlink():
            raise ValueError(f'Unexpected link: {name}')
        missing = not src.exists()
        if missing and download:
            with urllib.request.urlopen(url, timeout=90) as remote, dest.open('xb') as out:
                shutil.copyfileobj(remote, out)
        else:
            shutil.copyfile(src, dest)
        if digest(dest) != expected:
            raise ValueError(f'Incorrect SHA-256 for {name}; supply the pinned file')
        if missing:
            cache.mkdir(parents=True, exist_ok=True)
            with tempfile.TemporaryDirectory(dir=cache) as tmp:
                os.link(shutil.copyfile(dest, Path(tmp) / name), src)


def extract(archive, dest):
    # Only called on checksum-verified upstream archives, never local app data.
    with zipfile.ZipFile(archive) as z:
        for entry in z.infolist():
            if entry.filename == 'resources/default_app.asar':
                continue
            if entry.filename.startswith('locales/') and not entry.filename.startswith('locales/en-'):
                continue
            path = Path(z.extract(entry, dest))
            path.chmod(0o755 if entry.is_dir() or entry.external_attr >> 16 & 0o111 else 0o644)


def electron(work, archive, tree, notice):
    extract(work / archive, tree)
    if (tree / 'version').read_text().strip() != ELECTRON:
        raise ValueError('Unexpected Electron version')
    shutil.copytree(work / 'app', tree / 'resources/app')
    (tree / 'RUNTIME-NOTICES.txt').write_text(
        f'Electron {ELECTRON}: LICENSE and LICENSES.chromium.html\n' + notice,
        encoding='utf-8')


def linux(work, output):
    tree = work / 'Huntwright.AppDir'
    electron(work, 'linux.zip', tree, 'AppImage type2-runtime fedfad5: LICENSE.AppImage.txt\n'
             'https://github.com/AppImage/type2-runtime/tree/fedfad5\n')
    (tree / 'electron').rename(tree / 'huntwright')
    for name in ('AppRun', 'huntwright.desktop'):
        src = ROOT / 'desktop' / name
        if src.is_symlink() or not src.is_file():
            raise ValueError(f'Invalid launcher: {name}')
        shutil.copyfile(src, tree / name)
    (tree / 'AppRun').chmod(0o755)
    shutil.copyfile(work / 'app/icon.png', tree / 'huntwright.png')
    shutil.copyfile(tree / 'huntwright.png', tree / '.DirIcon')
    (tree / 'LICENSE.AppImage.txt').write_text(APPIMAGE_LICENSE, encoding='utf-8')
    fs = work / 'app.squashfs'
    subprocess.run(['mksquashfs', tree, fs, '-comp', 'zstd', '-b', '1M', '-noappend',
                    '-all-root', '-no-xattrs', '-no-progress', '-processors', '4',
                    '-mkfs-time', '0', '-all-time', '0'], check=True,
                   env={k: v for k, v in os.environ.items() if k != 'SOURCE_DATE_EPOCH'})
    with output.open('xb') as out:
        for part in (work / 'runtime', fs):
            with part.open('rb') as src:
                shutil.copyfileobj(src, out)
    output.chmod(0o755)


def brand(work, version):
    wine = shutil.which(os.environ.get('WINE', 'wine'))
    if not wine:
        raise ValueError('Set WINE to a Wine executable')
    prefix = Path(os.environ.get('WINEPREFIX') or work / 'prefix').absolute()
    if prefix.is_symlink() or prefix.resolve().is_relative_to(ROOT) or prefix.name == '.wine':
        raise ValueError('Choose a separate disposable WINEPREFIX')
    prefix.mkdir(mode=0o700, exist_ok=True)
    if any(prefix.iterdir()):
        raise ValueError('Refusing to use a nonempty WINEPREFIX')
    home = work / 'home'
    home.mkdir(mode=0o700)
    env = dict(PATH=os.environ['PATH'], HOME=str(home), TMPDIR=str(work),
               XDG_RUNTIME_DIR=str(home), WINEPREFIX=str(prefix), WINEDEBUG='-all',
               WINEDLLOVERRIDES='mscoree,mshtml=')
    subprocess.run(['magick', 'app/icon.png', '-strip', '-define',
                    'icon:auto-resize=128,64,48,32,16', 'icon.ico'], cwd=work, env=env, check=True)
    numeric = re.split('[-+]', version)[0]
    command = [os.path.abspath(wine), 'rcedit.exe', r'Huntwright\Huntwright.exe',
               '--set-icon', 'icon.ico', '--set-file-version', numeric,
               '--set-product-version', numeric]
    for key, val in {'ProductName': 'Huntwright', 'FileDescription': 'Huntwright',
                     'CompanyName': 'Huntwright contributors', 'InternalName': 'Huntwright',
                     'OriginalFilename': 'Huntwright.exe', 'ProductVersion': version}.items():
        command.extend(['--set-version-string', key, val])
    with (work / 'wine.log').open('wb') as log:
        subprocess.run(command, cwd=work, env=env, stdout=log, stderr=log, check=True, timeout=120)
        server = Path(wine).absolute().with_name('wineserver')
        if server.is_file():
            subprocess.run([server, '-w'], cwd=work, env=env, stdout=log, stderr=log,
                           check=True, timeout=30)


def windows(work, output, version):
    tree = work / 'Huntwright'
    electron(work, 'win32.zip', tree,
             f'CPython {PYTHON}: resources/app/engine/runtime/LICENSE.txt\n')
    (tree / 'electron.exe').rename(tree / 'Huntwright.exe')
    brand(work, version)
    extract(work / 'py.zip', tree / 'resources/app/engine/runtime')
    # Preserve upstream LICENSE, LICENSES.chromium.html and the embedded Python LICENSE.txt.
    with zipfile.ZipFile(output, 'x') as z:
        for path in sorted(tree.rglob('*')):
            if path.is_file():
                info = zipfile.ZipInfo(path.relative_to(work).as_posix(), (1980, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = path.stat().st_mode << 16
                with path.open('rb') as src, z.open(info, 'w') as dest:
                    shutil.copyfileobj(src, dest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True, help='external runtime download directory')
    parser.add_argument('--download', action='store_true', help='fetch missing pinned inputs')
    args = parser.parse_args()
    os.umask(0o022)
    release = ROOT / 'release'
    if release.is_symlink():
        raise ValueError('Refusing a linked output directory')
    with tempfile.TemporaryDirectory(prefix='huntwright-') as tmp:
        work = Path(tmp).resolve()
        version = snapshot(work / 'app')
        inputs(args.cache.resolve(), work, args.download)
        release.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=release) as stage:
            base = Path(stage) / f'Huntwright-{version}'
            image = Path(f'{base}-x86_64.AppImage')
            archive = Path(f'{base}-windows-x64.zip')
            windows(work, archive, version)
            linux(work, image)
            for path in (image, archive):
                path.replace(release / path.name)
                print(digest(release / path.name), path.name)


if __name__ == '__main__':
    main()
