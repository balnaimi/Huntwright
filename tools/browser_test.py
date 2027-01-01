"""Exercise the built guide over loopback, or an explicit published site."""
import functools
import http.server
import os
import sys
import threading
from playwright.sync_api import sync_playwright
from version import ROOT, version


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT / 'dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = sys.argv[1] if len(sys.argv) > 1 else f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    errors = []
    for lang, direction, width in [('en', 'ltr', 1360), ('ar', 'rtl', 390)]:
        page = browser.new_page(viewport={'width':width, 'height':900})
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('response', lambda r: errors.append(str(r.status)+r.url[:140]) if r.status >= 400 else None)
        page.goto(base + ('?ui=ar' if lang == 'ar' else ''))
        page.locator('#ink[src]').wait_for()
        assert page.locator('#version').text_content() == 'v' + version()
        assert page.locator('html').get_attribute('lang') == lang
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not page.locator('#card').count()
        assert page.locator('#title').is_visible() and page.locator('#open').is_visible()
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/data/'))")
        page.locator('#download').click()
        page.locator('#downloads[open]').wait_for()
        release = 'https://github.com/balnaimi/Huntwright/releases/'
        for platform, suffix in [('windows', 'windows-x64.zip'), ('linux', 'x86_64.AppImage')]:
            link = page.locator('#' + platform)
            assert link.is_visible()
            assert link.get_attribute('href') == f'{release}download/v{version()}/Huntwright-{version()}-{suffix}'
        assert page.locator('.releases').get_attribute('href') == release + 'latest'
        page.locator('#close').click()
        page.locator('#downloads').wait_for(state='hidden')
        page.locator('#open').click()
        page.wait_for_selector('#card .name')
        assert 'guide.html' in page.url and page.locator('html').get_attribute('lang') == lang
        page.go_back()
        page.locator('#ink[src]').wait_for()
        count = int(page.locator('#count').inner_text())
        builds = int(page.locator('#builds').inner_text())
        for _ in range(count):
            page.locator('#next').click()
            page.evaluate("document.querySelector('#ink').decode()")
            assert page.locator('#name').text_content() and page.locator('#loadState').text_content()
        page.locator('#focus').click()
        page.wait_for_selector('#card .name')
        assert '#ajarakan' in page.url and page.locator('html').get_attribute('dir') == direction
        page.locator('#card .plate .etch').wait_for()
        assert page.locator('#card .plate [data-weak="true"]').count() > 0
        page.locator('#card .plate [data-weak="true"]').first.click()
        assert page.locator('#card .plate .lit').count() == 1
        page.locator('[data-expand]').click()
        page.locator('#folioZoom .plate .etch').wait_for()
        page.keyboard.press('Escape')
        page.locator('[data-art="model"]').click()
        page.locator('#card .model img').wait_for()
        page.locator('[data-expand]').click()
        page.locator('#folioZoom .model img').wait_for()
        page.keyboard.press('Escape')
        for selector in ('.gs-w-name > img', '.jewel-pic', '.kit-piece img', '.kit-charm img'):
            thumb = page.locator('#card ' + selector).first
            thumb.evaluate('img => img.click()')
            zoom = page.locator('#gearDialog img')
            zoom.wait_for(timeout=5000)
            zoom.evaluate('img => img.decode()')
            assert zoom.get_attribute('src') == thumb.get_attribute('src')
            page.keyboard.press('Escape')
        page.locator('a[hreflang]').click()
        page.locator(f'html:not([lang={lang}]) #card .name').wait_for()
        assert '#ajarakan' in page.url
        page.goto(base + 'guide.html?guest=1&ui=' + lang + '#ajarakan')
        page.locator('#hw-home[href]').click()
        page.locator('#ink[src]').wait_for()
        assert 'guest=1' in page.url
        for selector in ('.logo', '#open', '#focus', '#language'):
            assert 'guest=1' in page.locator(selector).get_attribute('href')
        page.locator('#language').click()
        page.locator(f'html:not([lang={lang}]) #ink[src]').wait_for()
        page.locator('#focus').click()
        page.locator('#card .name').wait_for()
        assert 'guest=1' in page.url and page.locator('#campBar').count() == 0
        assert 'guest=1' in page.locator('a[hreflang]').get_attribute('href')
        page.goto(base + 'guide.html?verify&ui=' + lang)
        page.locator('body[data-test]').wait_for(state='attached', timeout=90000)
        result = page.evaluate('document.body.dataset.test')
        print(result)
        assert result.startswith(f'PASS {lang} {count} cards {builds} builds '), result
        page.close()
    browser.close()
    assert not errors, errors[:3]
server.shutdown()
