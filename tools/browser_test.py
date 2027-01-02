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
        page.wait_for_selector('#trail h1')
        assert not page.locator('#card').is_visible()
        assert page.locator('[data-help=finder]').is_visible()
        assert not page.locator('#trail img').count()
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/data/'))")
        page.click('.mission[data-help=finder]')
        for step in ('close', 'power'):
            page.click('[data-answer=' + step + ']')
        assert page.locator('.duel .moves svg').count() == 6
        assert page.locator('.duel .demo-film').count() == 2
        page.click('[data-answer=great-sword]')
        page.click('[data-help=accept]')
        page.click('[data-rehearse]')
        assert page.locator('.moves > [aria-current=step]').count() == 1
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/data/'))")
        page.click('[data-help=trained]')
        page.wait_for_selector('#trailStage')
        assert page.locator('.attack-scale img').count() == 2
        page.go_back()
        page.wait_for_selector('.drill li[aria-current=step]')
        page.click('.trail-back')
        page.click('[data-help=slow]')
        page.click('#trailGoal summary')
        page.select_option('#trailGoal [data-trail-weapon]', 'hammer')
        page.click('.trail-back')
        page.reload()
        page.click('.camp-cta[data-help=slow]')
        page.wait_for_selector('#trailGoal[open]')
        assert page.locator('#trailGoal select').first.input_value() == 'hammer'
        page.select_option('#trailStage', '2')
        page.click('#trail [data-scale=raw]')
        page.click('.trail-back')
        page.goto(base + 'guide.html?ui=' + lang)
        page.wait_for_selector('[data-restart=ask]')
        page.evaluate("localStorage.setItem('guest:huntwright-trail:weapon','bow')")
        page.click('[data-restart=ask]')
        page.click('[data-restart=cancel]')
        page.click('.camp-cta[data-help=slow]')
        page.wait_for_selector('#trailGoal[open]')
        assert page.input_value('#trailStage') == '2'
        assert page.locator('#trail [data-scale=raw]').get_attribute('aria-pressed') == 'true'
        page.click('.trail-back')
        page.click('[data-restart=ask]')
        page.click('[data-restart=confirm]')
        page.wait_for_selector('.camp-cta[data-help=finder]')
        page.go_back()
        page.wait_for_selector('.camp-cta[data-help=finder]')
        page.reload()
        page.wait_for_selector('.camp-cta[data-help=finder]')
        assert not page.locator('[data-restart], .camp-current').count()
        assert not any(k in page.url for k in ('weapon=', 'stage=', 'target=', 'help='))
        assert page.evaluate("localStorage.getItem('guest:huntwright-trail:weapon')") == 'bow'
        assert page.evaluate("localStorage.getItem('huntwright-attack')") == 'raw'
        assert not page.evaluate("Object.keys(localStorage).some(k=>/^huntwright-trail:(weapon|target|stage|next:|section:)/.test(k))")
        page.evaluate('localStorage.clear()')
        page.goto(base + 'guide.html?ui=' + lang)
        page.wait_for_selector('#trail h1')
        for path in ('finder', 'hurt', 'slow', 'monster', 'gear'):
            assert page.locator(f'.mission[data-help={path}]').is_visible()
        page.click('.mission[data-help=gear]')
        page.select_option('[data-trail-weapon]', 'great-sword')
        page.click('.camp-recipe summary')
        assert '528' in page.locator('.attack-scale').inner_text()
        assert '432' in page.locator('.attack-scale').inner_text()
        assert page.locator('.attack-verdict bdi').inner_text() == '96'
        page.click('#trail [data-scale=raw]')
        assert page.locator('.power-row strong bdi').all_inner_texts() == ['110', '90']
        assert page.locator('.attack-verdict bdi').inner_text() == '20'
        assert page.locator('.camp-recipe[open]').count()
        page.click('#trail [data-scale=display]')
        assert page.locator('.power-row strong bdi').all_inner_texts() == ['528', '432']
        assert page.locator('.attack-meaning').is_visible()
        assert page.locator('.power-row strong small').count() == 2
        page.click('.attack-guide summary')
        assert page.locator('.attack-guide bdi[dir=ltr]').all_inner_texts() == ['110 × 4.8 = 528', '90 × 4.8 = 432']
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('.attack-guide summary')
        assert '×2' in page.locator('.camp-recipe').inner_text()
        page.click('[data-help=set]')
        page.wait_for_selector('.forge-gear')
        weapon = page.locator('.forge-gear [data-piece="0"]')
        assert '528' in weapon.inner_text()
        page.click('#card [data-scale=raw]')
        assert '110' in weapon.inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.go_back()
        assert page.locator('.power-row strong bdi').all_inner_texts() == ['110', '90']
        page.wait_for_selector('.camp-recipe[open]')
        assert page.locator('.smith-class').get_attribute('data-equipped') == 'great-sword'
        page.go_forward()
        page.wait_for_selector('.forge-gear')
        page.click('[data-level=simple]')
        page.wait_for_selector('.camp-recipe[open]')
        page.click('.trail-back')
        page.click('[data-help=finder]')
        for step in ('close', 'power', 'hammer'):
            page.click('[data-answer=' + step + ']')
        assert 'route=close.power.hammer' in page.url
        page.locator('.camp-recommendation img').first.evaluate('i=>i.decode()')
        page.click('[data-help=swap]')
        assert 'route=close.power.great-sword' in page.url
        page.click('[data-help=swap]')
        page.click('[data-help=accept]')
        assert page.locator('#trail[data-place=yard] .drill li').count() == 3
        assert page.locator('.demo-film').get_attribute('href') == 'https://www.youtube.com/watch?v=1SVhAsgES1k'
        for idx, key in enumerate(['RT', 'R2', 'R']):
            page.locator(f'[data-pad="{idx}"]').click()
            assert page.locator('#bindings kbd').first.inner_text() == key
        for idx in range(3):
            page.click('[data-rehearse]')
            assert page.locator('.drill li').nth(idx).get_attribute('aria-current') == 'step'
        page.click('[data-rehearse]')
        assert not page.locator('.drill [aria-current]').count()
        page.click('[data-help=trained]')
        page.wait_for_selector('#trail[data-place=smithy] [data-equipped=hammer]')
        page.click('.smith-outfit summary')
        assert page.locator('.smith-outfit img').count() >= 5
        part = page.locator('.smith-outfit .camp-part').first
        part.locator('.craft-name').click()
        part.locator('.piece-craft[open] .craft-body').wait_for()
        assert part.locator('.craft-body').inner_text().strip()
        page.locator('.smith-outfit img').evaluate_all('els=>Promise.all(els.map(i=>i.decode()))')
        page.click('[data-help=depart]')
        page.wait_for_selector('#trail[data-place=book] #trailMonster')
        page.click('[data-help=debrief]')
        page.click('.trail-back')
        assert page.locator('#trail .camp-cta').get_attribute('data-help') == 'grow'
        assert page.locator('#trail .mission-list button').count() == 5
        assert page.locator('[data-level=simple]').get_attribute('aria-pressed') == 'true'
        for issue in ['start', 'slow', 'hurt', 'fine']:
            page.click('[data-help=grow]')
            page.locator('[data-help=' + issue + ']').click()
            assert page.locator('#trail .trail-do').inner_text()
            assert not page.locator('#trail select:visible').count()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if issue == 'start':
                page.click('#trailPractice summary')
                picker = page.locator('#trailPractice select')
                types = picker.evaluate('e=>Array.from(e.options, o=>o.value).filter(Boolean)')
                assert len(set(types)) == 14
                tips = set()
                for kind in types:
                    picker.select_option(kind)
                    tips.add(page.locator('#trailTip').inner_text())
                assert len(tips) == len(types) and 'undefined' not in tips
            if issue in ['slow', 'hurt']:
                page.click('#trailGoal summary')
                page.select_option('#trailGoal [data-trail-weapon]', 'hammer')
                page.select_option('#trailStage', '1')
                page.locator('#trailExample img').first.evaluate('i=>i.decode()')
                assert page.locator('#trailExample strong').first.inner_text()
            if issue == 'fine':
                assert not page.locator('#trail select').count()
            page.click('.trail-back')
        page.click('[data-help=monster]')
        page.select_option('#trailMonster', 'ajarakan')
        assert page.locator('#trail h2 bdi').inner_text()
        page.click('[data-help=diagram]')
        page.wait_for_selector('#folioZoom[open] .etch')
        page.click('#folioZoom form button')
        assert page.locator('#trailMonster').input_value() == 'ajarakan'
        page.click('[data-help=map]')
        page.wait_for_selector('#card .name')
        assert '#ajarakan' in page.url
        page.click('[data-level=simple]')
        page.click('.trail-back')
        assert 'guide.html' in page.url and page.locator('html').get_attribute('lang') == lang
        page.go_back()
        page.wait_for_selector('#trailMonster')
        assert page.locator('#trailMonster').input_value() == 'ajarakan'
        page.goto(base + ('?ui=ar' if lang == 'ar' else ''))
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
        assert not page.locator('#campBar,#campDialog,input[type=file],[data-goal] [value=owned]').count()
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
        assert page.locator('[data-style="specialized"][aria-pressed="true"]').count() == 1
        assert not page.locator('[data-piece="1"]').count()
        assert page.locator('[data-goal]').input_value() == 'general'
        assert not page.locator('[data-goal]').is_visible()
        assert page.locator('[data-mode="0"][aria-pressed="true"]').count()
        page.locator('[data-rank="1"]').click()
        page.locator('[data-mode="1"]').click()
        page.locator('.advanced > summary').click()
        page.locator('[data-goal]').select_option('classic')
        page.locator('[data-style="focus"]').click()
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
        primary = page.locator('[data-hand="0"]')
        secondary = page.locator('[data-hand="1"]')
        choices = primary.locator('option').evaluate_all('els => els.map(el => el.value)')
        assert len(set(choices)) == 14
        if lang == 'en':
            decoded = page.evaluate("""async () => {
              const {images} = await (await fetch('./data/forge-art.json')).json();
              for(let i=0; i<images.length; i+=20) {
                await Promise.all(images.slice(i,i+20).map(async url => {
                  const image = new Image();
                  image.src = url;
                  await image.decode();
                  if(!image.naturalWidth || !image.naturalHeight) throw Error('Invalid illustration');
                }));
              }
              return images.length;
            }""")
            print('Decoded', decoded, 'paired weapon and jewel images')
        assert not secondary.is_visible()
        assert page.locator('[data-style="specialized"][aria-pressed="true"]').count() == 1
        primary.select_option('hammer')
        page.locator('[data-rank="1"]').click()
        page.locator('[data-mode="1"]').click()
        page.locator('.advanced > summary').click()
        assert not page.locator('[data-goal] [value="owned"]').count()
        for goal in ['counter','survival','damage','budget']:
            page.locator('[data-goal]').select_option(goal)
            assert 'goal=' + goal in page.url
            assert page.locator('.forge-gear [data-piece]').count() == (6 if goal == 'budget' else 7), goal
            assert page.locator('.forge-gear details.why-gear').count()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        page.locator('[data-easy]').click()
        assert not page.locator('[data-goal]').is_visible()
        page.locator('.advanced > summary').click()
        kit = page.locator('.forge-gear [data-piece] h4').all_text_contents()
        solo_list = page.locator('[data-prep]').evaluate_all('els => els.map(x => x.dataset.save)')
        page.locator('.style-compare > summary').click()
        secondary.select_option('bow')
        page.locator('.style-results table').wait_for()
        assert page.locator('.style-results th[scope="col"]').count() == 3
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        assert not any(s in page.locator('.style-results').inner_text() for s in ['NaN','null','undefined'])
        assert kit == page.locator('.forge-gear [data-piece] h4').all_text_contents()
        assert solo_list == page.locator('[data-prep]').evaluate_all('els => els.map(x => x.dataset.save)')
        page.locator('[data-specialize]').click()
        assert primary.input_value() == 'bow' and not page.locator('[data-piece="1"]').count()
        primary.select_option('hammer')
        page.locator('[data-style="focus"]').click()
        secondary.select_option('bow')
        assert kit == page.locator('.forge-gear [data-piece]:not([data-piece="1"]) h4').all_text_contents()
        assert page.locator('[data-piece="1"]').count() == 1
        page.locator('[data-style="balanced"]').click()
        assert 'style=balanced' in page.url
        page.reload()
        page.locator('[data-style="balanced"][aria-pressed="true"]').wait_for(state='attached')
        assert secondary.input_value() == 'bow'
        assert 'goal=general' in page.url
        for weapon in choices:
            primary.select_option(weapon)
            assert page.locator('.forge-gear [data-piece]').count() >= 7, (lang, weapon, errors[:1])
            assert page.locator('.forge-gear img.forge-pic').count() == 8
            assert page.locator('[data-swap]').count()==8
            swap = page.locator('[data-swap="0"]')
            swap.evaluate('el=>el.open=true')
            swap.locator('[data-alternative="0"] img.forge-pic').first.evaluate('el=>el.decode()')
            assert swap.locator('h4').count() == 1
            assert page.locator('.forge-gear').evaluate("el => !/undefined|NaN/.test(el.innerText)")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), weapon
        primary.select_option('hammer')
        page.locator('[data-view="jewels"]').evaluate('el => el.click()')
        page.locator('.forge-sockets img').first.evaluate('el => el.click()')
        page.locator('#gearDialog img').evaluate('el => el.decode()')
        page.keyboard.press('Escape')
        page.locator('[data-view="prep"]').evaluate('el => el.click()')
        assert page.locator('.forge-prep').is_visible() and page.locator('[data-prep]').count() >= 8
        assert page.locator('.forge-prep .mat-action').count() > 0
        progress = page.locator('[data-prep-count]')
        assert progress.text_content() == '0/8'
        page.locator('[data-prep][data-optional]').first.evaluate('el => el.click()')
        assert progress.text_content() == '0/8'
        page.locator('[data-prep]:not([data-optional])').first.evaluate('el => el.click()')
        assert progress.text_content() == '1/8'
        page.locator('[data-turn="1"]').first.evaluate('el => el.click()')
        assert '#ajarakan' not in page.url and progress.text_content() == '1/8'
        page.locator('[data-turn="-1"]').first.evaluate('el => el.click()')
        assert '#ajarakan' in page.url and progress.text_content() == '1/8'
        page.locator('[data-mode="0"]').evaluate('el => el.click()')
        assert not page.locator('.forge-sockets img').count()
        page.locator('[data-mode="1"]').evaluate('el => el.click()')
        page.locator('[data-view="gear"]').evaluate('el => el.click()')
        page.locator('[data-switch]').evaluate('b => b.click()')
        assert primary.input_value() == 'bow' and secondary.input_value() == 'hammer'
        page.locator('[data-switch]').evaluate('b => b.click()')
        page.locator('.alternatives').evaluate('el => el.open = true')
        page.locator('[data-alternative]').first.wait_for(state='attached')
        page.locator('.forge-section img').evaluate_all('els => Promise.all(els.map(e => e.decode()))')
        for selector in ('.forge-gear img.forge-pic', '.alternatives img.forge-pic'):
            thumb = page.locator(selector).first
            thumb.evaluate('el => el.click()')
            zoom = page.locator('#gearDialog img')
            zoom.wait_for(timeout=5000)
            assert zoom.get_attribute('src') == thumb.get_attribute('src')
            page.keyboard.press('Escape')
        page.locator('a[hreflang]').click()
        page.locator(f'html[lang={lang}] [data-hand]').first.wait_for(state='attached')
        assert 'guest=1' in page.url and 'main=hammer' in page.url and 'reserve=bow' in page.url
        assert primary.input_value() == 'hammer' and secondary.input_value() == 'bow'
        assert page.locator('#campBar').count() == 0
        assert 'style=balanced' in page.url
        page.goto(base+'guide.html?guest=1&main=hammer&reserve=bow#ajarakan')
        page.locator('[data-style="balanced"][aria-pressed="true"]').wait_for(state='attached')
        page.goto(base + 'guide.html?guest=1&ui=' + lang)
        page.wait_for_selector('#trail h1')
        assert not page.locator('.camp-current').count()
        page.click('[data-help=picker]')
        assert page.locator('[data-sample]').count() == 14
        page.locator('[data-sample] img').evaluate_all('els=>Promise.all(els.map(i=>i.decode()))')
        page.click('[data-sample=bow]')
        page.click('[data-help=accept]')
        page.click('[data-help=gear]')
        assert page.locator('.smith-class').get_attribute('data-equipped') == 'bow'
        page.select_option('#trailStage', '3')
        page.click('#trailLanguage')
        page.wait_for_selector(f'html:not([lang={lang}]) #trailExample img')
        assert 'guest=1' in page.url and page.locator('#trailStage').input_value() == '3'
        example = page.locator('#trailExample img').first.get_attribute('src')
        page.click('[data-help=set]')
        page.wait_for_selector('.forge-gear')
        assert 'main=bow' in page.url and 'guest=1' in page.url and 'goal=general' in page.url
        assert page.locator('.forge-gear [data-piece="0"] img').first.get_attribute('src') == example
        assert not page.locator('#campBar').count()
        page.click('[data-level=simple]')
        page.click('[data-level=advanced]')
        page.goto(base + 'guide.html?guest=1')
        page.wait_for_selector('#card .name')
        page.click('[data-level=simple]')
        page.reload()
        page.wait_for_selector('#trail h1')
        page.goto(base + 'guide.html?ui=' + lang + '&display=simple&help=hurt&weapon=great-sword&stage=0&section=trailGoal')
        page.click('.camp-recipe > summary')
        recipe = page.locator('.camp-recipe')
        assert recipe.locator('.mat-common .mat-quest [data-atlas]').count() == 1
        icons = recipe.locator('.mat-name [data-atlas] img')
        assert icons.count() == 3
        assert icons.evaluate_all('async nodes => {await Promise.all(nodes.map(n => n.decode())); return nodes.every(n => n.offsetWidth === 30)}')
        assert recipe.locator('.mat-row > .mat-action .mat-rate').all_inner_texts() == ['50%', '100%', '50%']
        assert recipe.locator('.mat-name > .numeric-token').all_inner_texts() == ['×2', '×1', '×2']
        recipe.locator('[data-source-map=chatacabra]').click()
        page.wait_for_selector('#folioZoom[open] .etch')
        page.keyboard.press('Escape')
        recipe.locator('.mat-notes > summary').first.click()
        assert '30%' in recipe.locator('.mat-notes[open]').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.goto(base + 'guide.html?ui=' + lang + '&display=advanced&view=gear&style=specialized&main=great-sword&goal=general&mode=first&rank=high#blangonga')
        head = page.locator('.forge-gear [data-piece="2"]')
        sheet = head.locator('details[data-craft="Bulaqchi Specs α"]')
        name = head.locator('h4 .craft-name')
        name.wait_for()
        before = (page.url, len(page.context.pages), page.locator('[data-prep]:checked').count())
        name.click()
        ingredient = sheet.locator('[data-material="Bulaqchi Carapace"]')
        ingredient.wait_for()
        assert '2,500' in sheet.locator('.craft-price').inner_text()
        assert sheet.locator('[data-material]').count() == 1
        assert ingredient.locator('.mat-name .numeric-token').inner_text() == '×5'
        assert ingredient.locator('.mat-rate').inner_text() == '100%'
        assert '1' in ingredient.locator('.mat-action').inner_text() and '3' in ingredient.locator('.mat-action').inner_text()
        sheet.locator('summary').first.click()
        ingredient.wait_for(state='hidden')
        name.press('Enter')
        ingredient.wait_for()
        assert before == (page.url, len(page.context.pages), page.locator('[data-prep]:checked').count())
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        atlas = page.locator('#wildsAtlas')
        ingredient.locator('[data-atlas="Bulaqchi"]').first.click()
        atlas.locator('[data-entry="q40"]').click()
        assert '×12' in atlas.inner_text()
        atlas.locator('[data-back]').click()
        assert '100%' in atlas.inner_text()
        atlas.locator('[data-close]').click()
        assert sheet.get_attribute('open') is not None
        assert before == (page.url, len(page.context.pages), page.locator('[data-prep]:checked').count())
        page.goto(base + 'guide.html?ui=' + lang + '&display=simple')
        page.locator('#openAtlas').click()
        search = atlas.locator('input')
        search.fill('yian kut ku')
        atlas.locator('[data-entry="m18"]').click()
        assert atlas.locator('[data-switch="low"]').count() == 0
        atlas.locator('[data-part]').first.click()
        assert atlas.locator('[data-part][aria-pressed=true]').count() == 1
        atlas.locator('[data-entry="i482"]').click()
        assert '100%' in atlas.inner_text()
        assert atlas.locator('.at-body').evaluate('e=>e.scrollWidth<=e.clientWidth')
        atlas.locator('[data-back]').click()
        atlas.locator('[data-back]').click()
        assert search.input_value() == 'yian kut ku'
        search.fill('Mimiphyta Ticket')
        atlas.locator('[data-entry="i566"]').click()
        atlas.locator('[data-entry="e0"]').click()
        assert 'Kut-Ku Gone Cuckoo' in atlas.inner_text()
        for term, source, target in [('Powercharm', 'i128', 'q121'), ('EZ Shock Trap', 'i108', 'i19'), ('Chillshroom', 'i438', 'l1')]:
            atlas.locator('[data-browse]').click()
            atlas.locator('input').fill(term)
            atlas.locator(f'[data-entry="{source}"]').click()
            assert atlas.locator('.at-hint').first.inner_text().strip()
            atlas.locator(f'[data-entry="{target}"]').first.click()
            if target == 'l1':
                assert atlas.locator('[data-entry="i438"]').count() == 1
            atlas.locator('[data-back]').click()
            assert atlas.locator(f'[data-entry="{target}"]').count() >= 1
        page.keyboard.press('Escape')
        items, tiles = page.evaluate("""async () => {
            const [catalog, inventory] = await Promise.all(['atlas', 'inventory-art'].map(
                name => fetch(`./data/${name}.json`).then(response => response.json())));
            const dialog = document.querySelector('#wildsAtlas');
            const trigger = document.body.appendChild(document.createElement('button'));
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 48;
            const ctx = canvas.getContext('2d', {willReadFrequently: true});
            const checked = new Set();
            let items = 0;
            for (const [id, row] of Object.entries(catalog)) {
                if (row.k !== 'Items') continue;
                trigger.dataset.atlas = id;
                trigger.click();
                await Promise.resolve(); // The atlas has already loaded.
                const img = dialog.querySelector('.at-title img');
                const index = inventory.art[row.n];
                if (!dialog.open || !img || img.src !== inventory.images[index] ||
                    !img.offsetWidth || !img.offsetHeight || getComputedStyle(img).visibility !== 'visible')
                    throw Error(`Missing or incorrect atlas image: ${id} ${row.n}`);
                items++;
                if (checked.has(index)) continue;
                await img.decode();
                ctx.clearRect(0, 0, 48, 48);
                ctx.drawImage(img, 0, 0, 48, 48);
                const pixels = ctx.getImageData(0, 0, 48, 48).data;
                let visible = 0, low = 765, high = 0;
                for (let i = 0; i < pixels.length; i += 4) {
                    if (pixels[i + 3] < 64) continue;
                    visible++;
                    const light = pixels[i] + pixels[i+1] + pixels[i+2];
                    low = Math.min(low, light);
                    high = Math.max(high, light);
                }
                if (visible < 40 || high - low < 30) throw Error(`Blank atlas image: ${id} ${row.n}`);
                checked.add(index);
            }
            dialog.close();
            trigger.remove();
            return [items, checked.size];
        }""")
        assert items >= 773 and tiles >= 370, (items, tiles)
        print(f"{lang}: {items} item cards, {tiles} nonblank images")
        page.goto(base + 'guide.html?verify&ui=' + lang)
        page.locator('body[data-test]').wait_for(state='attached', timeout=90000)
        result = page.evaluate('document.body.dataset.test')
        print(result)
        assert result.startswith(f'PASS {lang} {count} cards {builds} builds '), result
        page.close()
    browser.close()
    assert not errors, errors[:3]
server.shutdown()
