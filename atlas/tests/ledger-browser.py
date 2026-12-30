"""Ongoing Life Ledger journeys in isolated profiles; never real records."""
import datetime as dt
import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv('LEDGER_BASE_URL', 'http://127.0.0.1:8765')
ENGINE = os.getenv('LEDGER_BROWSER', 'chromium')
OUT = Path('artifacts/ledger-ui')
OUT.mkdir(parents=True, exist_ok=True)
DAY = '2026-10-08'
records = [{'date': DAY, 'units': {'Read': 25, 'LinkedIn Strategy': 1},
            'leisure': {'gamingMinutes': 40, 'readingDone': False}},
           {'date': '2025-10-02', 'units': {'Read': 10}, 'note': 'Historical note'}]
seed = {'lifeledger:v2': json.dumps(records), 'atlas.appearance.v1': 'dark'}
DISMISS = """() => {for (let i = 0; i < 40; i++) {const go = document.querySelector('.ledger-award-detail[open] .ledger-award-continue'); if (!go) break; if (getComputedStyle(go.closest('dialog')).backgroundImage === 'none') throw Error('Unlock lost its dark backdrop'); go.click();}}"""


def dismiss_when_blocked(target):
    # Tapping Mark done can unlock an achievement; Continue is what a person would press.
    target.add_locator_handler(target.locator('.ledger-award-detail[open]'), lambda: target.evaluate(DISMISS), no_wait_after=True)


with sync_playwright() as pw:
    browser = getattr(pw, ENGINE).launch(headless=True)
    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                                  has_touch=True, timezone_id='America/Winnipeg', reduced_motion='reduce')
    page = context.new_page()
    dismiss_when_blocked(page)
    page.set_default_timeout(10000)
    page.clock.set_fixed_time(dt.datetime(2026, 10, 8, 17, tzinfo=dt.timezone.utc))
    page.add_init_script("""(() => {if(!localStorage.getItem('ledger-ui-fixture')){
      for(const [k,v]of Object.entries(SEED))localStorage.setItem(k,v);
      localStorage.setItem('ledger-ui-fixture','1');}})();""".replace('SEED', json.dumps(seed)))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
    def no_overflow():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Horizontal overflow'
    def go_card(habit):
        while page.get_by_role('button', name='Previous habit', exact=True).is_enabled():
            page.get_by_role('button', name='Previous habit', exact=True).click()
        for _ in range(10):
            if page.locator('.ledger-habit-card:not([inert]) [data-habit="' + habit + '"]').count():
                return
            page.get_by_role('button', name='Next habit', exact=True).click()
        raise AssertionError('Habit missing from deck: ' + habit)
    def dismiss_rewards(target=page):
        target.evaluate("""() => {for (let i = 0; i < 40; i++) {const reward = document.querySelector('.ledger-reward[open]'); if (!reward) break;
          (reward.querySelector('[data-act="achvNext"]') || [...reward.querySelectorAll('button')].find(b => b.textContent.trim() === 'Continue')).click();}}""")
        expect(target.locator('.ledger-reward[open]')).to_have_count(0)
    try:
        page.goto(BASE + '/life-ledger.html', wait_until='networkidle')
        page.wait_for_function('!!window.LedgerDays && !!window.LedgerRhythm')
        expect(page.locator('#ledger-rhythm')).to_be_hidden()
        assert page.locator('#ledger-view-today > *').count() == 2
        assert page.evaluate('localStorage.getItem("lifeledger:v2")') == seed['lifeledger:v2']
        assert not page.locator('[data-habit="LinkedIn Strategy"]').count()
        assert page.locator('#ledger-rhythm .ledger-rhythm-row').count() == 2
        assert page.locator('.ledger-card-xp').count() == 10
        expect(page.locator('.ledger-habit-card:not([inert]) .ledger-card-xp')).to_contain_text('+100 XP when saved')
        expect(page.locator('.ledger-habit-card:not([inert]) .ledger-card-xp strong')).to_have_text('+100 XP')
        expect(page.locator('.ledger-habit-card:not([inert]) .ledger-xp-save-note')).to_have_text('when saved')
        assert page.locator('.ledger-habit-card').count() == 10
        expect(page.locator('#deckCounter')).to_have_text('1 / 10')
        assert page.locator('#ledger-view-today #ledger-rhythm, #ledger-view-today #ledger-leisure-preview, #ledger-view-today .ledger-day-options').count() == 0
        no_overflow()
        page.screenshot(path=str(OUT / f'{ENGINE}-today.png'), full_page=True)
        page.locator('#ledger-nav-progress').click()
        page.locator('#ledger-open-history').click()
        page.locator('#ledger-checkin-tools > summary').click()
        page.locator('#rhythm-week-reduced').click()
        expect(page.locator('#rhythm-week-reduced')).to_have_attribute('aria-pressed', 'true')
        assert page.evaluate('compute(state.days,state.goals).habit.Read.total') == 35
        page.get_by_role('button', name='Choose focus habits', exact=True).click()
        expect(page.get_by_role('dialog')).to_be_visible()
        no_overflow()
        expect(page.locator('#ledger-focus-count')).to_contain_text('2 of 3 selected')
        assert page.get_by_role('dialog').get_by_role('checkbox').count() == 10
        page.get_by_role('button', name='Save focus', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        expect(page.locator('#ledger-choose-focus')).to_be_focused()
        page.get_by_role('button', name='Edit goal for Read', exact=True).click()
        expect(page.locator('#rhythm-goal-normal')).to_have_attribute('step','1')
        expect(page.locator('#rhythm-goal-normal')).to_have_attribute('max','7')
        no_overflow()
        expect(page.locator('#rhythm-goal-target')).to_be_hidden()
        expect(page.locator('#rhythm-goal-due')).to_be_hidden()
        page.locator('#rhythm-goal-type').select_option('deadline')
        page.locator('#rhythm-goal-target').fill('100')
        page.locator('#rhythm-goal-due').fill('2027-02-01')
        page.get_by_role('button', name='Save goal', exact=True).click()
        expect(page.locator('#ledger-rhythm')).to_contain_text('Due')
        page.get_by_role('button', name='Quick catch-up', exact=True).first.click()
        page.locator('#rhythm-catchup-week').select_option('2026-10-05')
        page.locator('#rhythm-catchup-habit').select_option('Read')
        page.locator('#rhythm-catchup-amount').fill('50')
        page.locator('#rhythm-catchup-sessions').fill('2')
        page.get_by_role('button', name='Save weekly total', exact=True).click()
        expect(page.locator('#rhythm-catchup-title')).to_have_count(0)
        dismiss_rewards()
        assert page.evaluate('compute(state.days,state.goals).habit.Read.total') == 60
        assert len(json.loads(page.evaluate('localStorage.getItem("lifeledger:v2")'))) == 2
        page.locator('#ledger-leisure-preview').click()
        expect(page.locator('#ledger-leisure-sheet')).to_be_visible()
        expect(page.locator('#ledger-leisure')).to_contain_text('total unknown')
        for minutes in [59, 60]:
            page.locator('#leisure-minutes').click()
            page.locator('#leisure-manual-minutes').fill(str(minutes))
            page.get_by_role('button', name='Save total', exact=True).click()
            page.wait_for_function('!document.getElementById("leisure-manual-minutes")')
            assert page.evaluate('state.draft.Read') == 25
        page.locator('#ledger-leisure-close').click()
        page.locator('#ledger-nav-today').click()
        expect(page.locator('#ledger-checkin-save [data-act="commit"]')).to_have_text('Day saved')
        page.wait_for_function('JSON.parse(localStorage.getItem("lifeledger:v2")).some(d=>d.leisure?.screenMinutes===60)')
        dismiss_rewards()
        saved = json.loads(page.evaluate('localStorage.getItem("lifeledger:v2")'))
        assert next(d for d in saved if d['date'] == DAY)['units']['LinkedIn Strategy'] == 1
        for view in ['progress', 'achievements', 'history', 'today']:
            if view == 'history':
                page.locator('#ledger-nav-progress').click()
                page.locator('#ledger-open-history').click()
            else:
                page.locator('#ledger-nav-' + view).click()
            expect(page.locator('#ledger-view-' + view)).to_be_visible()
            no_overflow()
            page.screenshot(path=str(OUT / f'{ENGINE}-{view}.png'), full_page=True)
        page.reload(wait_until='networkidle')
        page.wait_for_function('!!window.LedgerDays')
        expect(page.locator('#rhythm-week-reduced')).to_have_attribute('aria-pressed', 'true')
        assert page.evaluate('compute(state.days,state.goals).habit.Read.total') == 60
        expect(page.locator('#ledger-lifetime-levels')).to_contain_text('Life Level 0')
        go_card('Read')
        page.get_by_role('textbox', name='Amount for Read', exact=True).fill('1000')
        expect(page.locator('.ledger-habit-card:not([inert]) .ledger-habit-status')).to_have_text('Edited')
        page.get_by_role('textbox', name='Amount for Read', exact=True).press('Tab')
        page.locator('#ledger-nav-today').click()
        page.locator('[data-act="commit"]').first.click()
        expect(page.get_by_role('dialog', name='Life · Level 1', exact=True)).to_be_visible()
        no_overflow()
        page.screenshot(path=str(OUT / f'{ENGINE}-level-up.png'))
        dismiss_rewards()
        expect(page.locator('#ledger-lifetime-levels')).to_contain_text('Life Level 1')
        page.locator('#ledger-nav-progress').click()
        expect(page.locator('#ledger-lifetime-levels')).to_contain_text('4,040 lifetime XP')
        assert page.locator('.ledger-value-level').count() == 5
        health=page.locator('.ledger-value-toggle[data-key="HEALTH"]')
        health.press('Enter')
        expect(page.locator('.ledger-value-toggle[data-key="HEALTH"]')).to_have_attribute('aria-expanded','true')
        expect(page.locator('#ledger-value-details-HEALTH')).to_be_visible()
        expect(page.locator('.ledger-value-toggle[data-key="HEALTH"]')).to_be_focused()
        page.screenshot(path=str(OUT / f'{ENGINE}-lifetime-levels.png'), full_page=True)
        page.locator('#ledger-nav-today').click()
        page.reload(wait_until='networkidle')
        expect(page.locator('#ledger-lifetime-levels')).to_contain_text('Life Level 1')
        for width in [320, 430, 1024]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.locator('#ledger-checkin-save').evaluate("n => getComputedStyle(n).position === 'static' && !!n.closest('#ledger-log')"), 'Save belongs inside the check-in'
            assert page.locator('.ledger-nav').bounding_box()['height'] <= 90, 'Four navigation tabs share one row'
            assert page.locator('.ledger-nav button').evaluate_all("ns => {const rs=ns.map(n=>n.getBoundingClientRect());return rs.length===4 && rs.every(r=>r.width>=44 && r.height>=44 && Math.abs(r.top-rs[0].top)<2)}"), 'All sections have full-size targets on one row'
            for index in range(10):
                expect(page.locator('#deckCounter')).to_have_text(f'{index + 1} / 10')
                assert page.locator('.ledger-habit-card:not([inert])').count() == 1
                no_overflow()
                assert page.locator('.ledger-habit-card:not([inert])').evaluate('''card => [...card.querySelectorAll('button,input')].every(el=>{const r=el.getBoundingClientRect(),v=document.getElementById('deckViewport').getBoundingClientRect();return r.width>=44 && r.height>=44 && r.left>=v.left && r.right<=v.right;})'''), 'Clipped or undersized card control'
                if index < 9:
                    page.get_by_role('button', name='Next habit', exact=True).click()
            expect(page.get_by_role('button', name='Next habit', exact=True)).to_be_disabled()
            for _ in range(9):
                page.get_by_role('button', name='Previous habit', exact=True).click()
            page.screenshot(path=str(OUT / f'{ENGINE}-cards-{width}.png'), full_page=True)
        page.get_by_role('button', name='What counts for Workouts Complete', exact=True).click()
        expect(page.get_by_role('button', name='What counts for Workouts Complete', exact=True)).to_have_attribute('aria-expanded', 'true')
        page.get_by_role('button', name='Next habit', exact=True).click()
        assert page.locator('.ledger-habit-card[aria-hidden="true"]').count() == 9
        page.get_by_role('button', name='Previous habit', exact=True).click()
        go_card('Read')
        read_card=page.locator('.ledger-habit-card:not([inert])')
        expect(read_card.locator('[data-act=num]')).to_have_value('1000')
        expect(read_card.locator('.ledger-card-xp')).to_be_hidden()
        read_card.locator('.ledger-amount-done').click()
        expect(read_card.locator('[data-act=num]')).to_have_value('10')
        expect(read_card.locator('.ledger-card-xp strong')).to_have_text('+40 XP')
        expect(read_card.locator('.ledger-quantity-context')).to_have_text('1,000 + 10 = 1,010 pages today')
        page.get_by_role('button', name='Did not do: Read', exact=True).click()
        page.wait_for_function('state.days.find(d=>d.date===state.logDate)?.missed.includes("Read") && !document.getElementById("app").inert')
        go_card('Read')
        expect(page.get_by_role('button', name='Leave unknown: Read', exact=True)).to_be_visible()
        page.get_by_role('button', name='Leave unknown: Read', exact=True).click()
        # This profile is isolated; visual checks may change its appearance only.
        page.evaluate("localStorage.setItem('atlas.appearance.v1','light')")
        page.reload(wait_until='networkidle')
        page.set_viewport_size({'width': 390, 'height': 844})
        no_overflow()
        page.screenshot(path=str(OUT / f'{ENGINE}-cards-light.png'), full_page=True)
        page.locator('#ledger-nav-progress').click()
        no_overflow()
        page.locator('[aria-label="How lifetime levels work"]').click()
        no_overflow()
        assert page.locator('#ledger-lifetime-levels .ledger-progress-info p').bounding_box()['width'] >= 250
        page.screenshot(path=str(OUT / f'{ENGINE}-progress-light.png'), full_page=True)
        expect(page.locator('#ledger-quick-reset')).to_be_hidden()
        page.locator('#ledger-nav-progress').click()
        page.locator('#ledger-open-history').click()
        expect(page.locator('#ledger-quick-reset')).to_be_hidden()
        page.get_by_role('button', name='Settings', exact=True).click()
        page.get_by_role('button', name='Reset progress', exact=True).click()
        expect(page.get_by_role('dialog', name='Reset progress?', exact=True)).to_be_visible()
        no_overflow()
        page.get_by_role('dialog', name='Reset progress?', exact=True).get_by_role('button', name='Reset progress', exact=True).click()
        expect(page.locator('#ledger-nav-today')).to_have_attribute('aria-selected', 'true')
        expect(page.locator('#ledger-quick-reset')).to_be_hidden()
        assert page.evaluate('JSON.parse(localStorage.getItem("lifeledger:v2")).length') == 0
        page.reload(wait_until='networkidle')
        page.locator('#ledger-nav-progress').click()
        expect(page.locator('#ledger-lifetime-levels h2')).to_have_text('Life Level 0')
        page.locator('#ledger-nav-progress').click()
        page.locator('#ledger-open-history').click()
        page.locator('#ledger-progress-archives > summary').click()
        page.locator('#ledger-progress-archives details > summary').click()
        expect(page.locator('#ledger-progress-archives')).to_contain_text('Historical note')
        page.get_by_role('button', name='Restore this progress', exact=True).click()
        page.get_by_role('button', name='Restore backup', exact=True).click()
        page.wait_for_function('!document.getElementById("app").inert && JSON.parse(localStorage.getItem("lifeledger:v2")).length > 0')
        no_overflow()
        page.locator('#ledger-nav-today').click()
        go_card('Meditation')
        meditation = page.get_by_role('textbox', name='Amount for Meditation', exact=True)
        meditation.fill('1441')
        page.locator('.ledger-habit-card:not([inert]) .ledger-amount-done').click()
        expect(page.locator('.ledger-habit-card:not([inert]) .ledger-entry-error')).to_have_text('Use at most 1,440 minutes in one day.')
        expect(meditation).to_be_focused()
        meditation.fill('7')
        expect(page.locator('.ledger-entry-error')).to_have_count(0)
        for habit, value in [('Meditation', '7'), ('Read', '13')]:
            go_card(habit)
            input_field = page.get_by_role('textbox', name='Amount for ' + habit, exact=True)
            input_field.fill(value)
            done = page.locator('.ledger-habit-card:not([inert]) .ledger-amount-done')
            box = done.bounding_box()
            assert box['width'] >= 44 and box['height'] >= 44
            done.press('Enter')
            page.wait_for_function('h => HABITS[state.cardIndex] !== h && !document.getElementById("app").inert', arg=habit)
            go_card(habit)
            expect(page.get_by_role('textbox', name='Amount for ' + habit, exact=True)).to_have_value(value)
            no_overflow()
        page.screenshot(path=str(OUT / f'{ENGINE}-amount-done.png'), full_page=True)
        # Discern exchange: use a new isolated profile and no real records.
        exchange_context = browser.new_context(viewport={'width': 320, 'height': 844}, is_mobile=True, has_touch=True, timezone_id='America/Winnipeg', reduced_motion='reduce')
        exchange = exchange_context.new_page()
        dismiss_when_blocked(exchange)
        exchange.clock.set_fixed_time(dt.datetime(2026, 10, 8, 17, tzinfo=dt.timezone.utc))
        exchange.on('pageerror', lambda e: errors.append(str(e)))
        exchange.goto(BASE + '/life-ledger.html', wait_until='networkidle')
        exchange.wait_for_function('!!window.LedgerDays && !!window.DiscernBridge')
        exchange.locator('#ledger-nav-progress').click()
        exchange.locator('#ledger-open-history').click()
        if not exchange.locator('#ledger-checkin-tools').evaluate('(n) => n.open'):
            exchange.locator('#ledger-checkin-tools > summary').click()
        exchange.locator('#ledger-leisure-preview').click()
        exchange.locator('#ledger-discern-bridge > summary').click()
        exchange.get_by_label('Gaming / scrolling on other devices (minutes)', exact=True).fill('10')
        exchange.get_by_label('Gaming / scrolling on other devices (minutes)', exact=True).press('Tab')
        with exchange.expect_download() as download_info:
            exchange.get_by_role('button', name='Export allowance file', exact=True).click()
        download = download_info.value
        allowance = json.loads(Path(download.path()).read_text())
        assert allowance['allowanceMinutes'] == 60 and allowance['otherDeviceMinutes'] == 10
        assert allowance['date'] == DAY
        assert exchange.evaluate('DiscernBridge.effectivePhoneBudget(' + json.dumps(allowance) + ')') == 49
        report = {'app': 'discern', 'kind': 'discern-usage', 'version': 1, 'id': 'a1234567-1234-4123-8123-123456789abc', 'date': DAY, 'generatedAt': 1791478800000, 'phoneMinutes': 20, 'otherDeviceMinutes': 10, 'totalMinutes': 30, 'source': 'user-confirmed-native-report', 'observedThresholdLowerBound': 20, 'emergencyReleased': False}
        report['generatedAt'] = exchange.evaluate('Date.now()')
        exchange.evaluate("report => Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {readText: async () => JSON.stringify(report)}})", report)
        exchange.get_by_role('button', name='Paste usage from Discern', exact=True).click()
        expect(exchange.get_by_role('dialog', name='Review Discern usage', exact=True)).to_be_visible()
        assert exchange.evaluate('state.days.length') == 0
        exchange.get_by_role('button', name='Use this total', exact=True).click()
        assert exchange.evaluate('state.draftLeisure.screenMinutes') == 30
        assert exchange.evaluate('state.days.length') == 0
        exchange.evaluate('LedgerDays.saveDay()')
        exchange.wait_for_function('state.days.length===1 && !document.getElementById("app").inert')
        assert exchange.evaluate('state.days[0].leisure.screenMinutes') == 30
        assert exchange.evaluate('state.days[0].leisure.discernReceipt.id') == report['id']
        dismiss_rewards(exchange)
        before_xp = exchange.evaluate('compute(state.days,state.goals).life.xp')
        exchange.locator('#ledger-nav-progress').click()
        exchange.locator('#ledger-open-history').click()
        if not exchange.locator('#ledger-checkin-tools').evaluate('(n) => n.open'):
            exchange.locator('#ledger-checkin-tools > summary').click()
        exchange.locator('#ledger-leisure-preview').click()
        exchange.locator('#ledger-discern-bridge > summary').click()
        exchange.locator('details.ledger-discern-paste > summary').click()
        exchange.get_by_label('Paste Discern usage JSON', exact=True).fill(json.dumps(report))
        exchange.get_by_role('button', name='Review pasted usage', exact=True).click()
        assert exchange.get_by_role('dialog', name='Review Discern usage', exact=True).count() == 0
        assert exchange.evaluate('compute(state.days,state.goals).life.xp') == before_xp
        assert exchange.evaluate('state.days[0].leisure.screenMinutes') == 30
        exchange.screenshot(path=str(OUT / f'{ENGINE}-discern-exchange.png'), full_page=True)
        exchange_context.close()
        reward_context = browser.new_context(viewport={'width': 320, 'height': 844}, is_mobile=True, has_touch=True, timezone_id='America/Winnipeg', reduced_motion='reduce')
        reward_page = reward_context.new_page()
        dismiss_when_blocked(reward_page)
        reward_page.on('pageerror', lambda e: errors.append(str(e)))
        reward_page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
        reward_page.clock.set_fixed_time(dt.datetime(2026, 10, 8, 17, tzinfo=dt.timezone.utc))
        reward_page.goto(BASE + '/life-ledger.html')
        reward_page.wait_for_function('!!window.LedgerDays')
        reward_page.locator('#ledger-nav-progress').click()
        reward_page.locator('#ledger-personal-rewards').get_by_role('button', name='Plan a reward', exact=True).click()
        editor = reward_page.locator('dialog.ledger-personal-editor[open]')
        editor.get_by_label('Reward', exact=True).fill('An afternoon at the bookstore')
        editor.get_by_label('Life Level', exact=True).fill('1')
        import base64
        photo_data = reward_page.evaluate("""() => {const c=document.createElement('canvas');c.width=480;c.height=300;const x=c.getContext('2d');x.fillStyle='#b89764';x.fillRect(0,0,480,300);x.fillStyle='#f3ede1';x.fillRect(140,50,200,210);x.fillStyle='#77551a';x.font='28px serif';x.fillText('Bookstore',173,150);return c.toDataURL('image/png').split(',')[1];}""")
        editor.get_by_label('Reward photo (optional)', exact=True).set_input_files({'name':'bookstore.png','mimeType':'image/png','buffer':base64.b64decode(photo_data)})
        expect(editor.locator('.ledger-reward-photo')).to_be_visible()
        reward_page.screenshot(path=str(OUT / f'{ENGINE}-personal-reward-editor.png'), full_page=True)
        editor.get_by_role('button', name='Save reward', exact=True).click()
        reward_page.wait_for_function('LedgerDays.drafts.rewards?.length===1 && !document.getElementById("app").inert')
        assert reward_page.evaluate('compute(state.days,state.goals).life.xp') == 0
        assert reward_page.evaluate('state.days.length') == 0
        assert reward_page.evaluate('LedgerDays.drafts.rewards[0].photo.startsWith("data:image/jpeg;base64,")')
        assert reward_page.evaluate('LedgerDays.drafts.rewards[0].photo.length <= 40000')
        expect(reward_page.locator('#ledger-personal-rewards')).to_be_visible()
        assert reward_page.locator('#ledger-personal-rewards').get_by_role('button', name='Mark enjoyed', exact=True).count() == 0
        reward_page.screenshot(path=str(OUT / f'{ENGINE}-personal-reward-planned.png'), full_page=True)
        reward_page.locator('#ledger-nav-today').click()
        reward_page.evaluate('state.draft.Read=Math.ceil(LedgerRhythm.lifeCost/100)*LedgerRhythm.xpUnit(HCFG.Read);void LedgerDays.saveDay()')  # the save can wait on the reward moment; the next line waits for its result
        reward_page.wait_for_function('compute(state.days,state.goals).life.level>=1 && !document.getElementById("app").inert')
        assert reward_page.evaluate('state.levelInfo.kicker') == 'Reward unlocked'
        dismiss_rewards(reward_page)
        before_reward_xp = reward_page.evaluate('compute(state.days,state.goals).life.xp')
        reward_page.locator('#ledger-nav-progress').click()
        reward_page.locator('#ledger-personal-rewards').get_by_role('button', name='Mark enjoyed', exact=True).click()
        reward_page.get_by_role('dialog', name='Enjoyed this reward?', exact=True).get_by_role('button', name='Mark enjoyed', exact=True).click()
        reward_page.wait_for_function('!!LedgerDays.drafts.rewards[0].claimedAt && !document.getElementById("app").inert')
        assert reward_page.evaluate('compute(state.days,state.goals).life.xp') == before_reward_xp
        reward_page.locator('.ledger-personal-history summary').click()
        reward_page.screenshot(path=str(OUT / f'{ENGINE}-personal-reward-enjoyed.png'), full_page=True)
        assert reward_page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        reward_page.reload()
        reward_page.wait_for_function('!!LedgerDays.drafts.rewards?.[0]?.claimedAt')
        reward_context.close()
        # Verify both local calendar downloads with outgoing requests blocked.
        planner_context = browser.new_context(viewport={'width': 375, 'height': 667}, has_touch=True,
                                              is_mobile=True, timezone_id='America/Winnipeg')
        planner_context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
        planner = planner_context.new_page()
        dismiss_when_blocked(planner)
        planner.clock.set_fixed_time(dt.datetime(2026, 12, 2, 17, tzinfo=dt.timezone.utc))
        planner.add_init_script("""if(!localStorage.getItem('lifeledger:calendar-uid:v1'))
          localStorage.setItem('lifeledger:day-mail:v1', JSON.stringify({uid:'legacy-calendar-id',ready:true,address:'fixture@example.invalid'}));""")
        planner.goto(BASE + '/life-ledger.html#timeline')
        planner.get_by_label('Timeline date').fill('2026-12-03')
        expect(planner.get_by_role('button',name='Download calendar')).to_be_disabled()
        planner.get_by_role('button', name='Schedule 📖 Read', exact=True).click()
        planner.get_by_label('Time in Winnipeg').fill('07:05')
        planner.get_by_role('button', name='Place habit', exact=True).click()
        expect(planner.locator('.lt-marker')).to_contain_text('7:05 AM')
        assert planner.evaluate("""() => document.querySelector('.lt-card').getBoundingClientRect().bottom <=
          document.querySelector('#ledger-dock').getBoundingClientRect().top""")
        download=planner.get_by_role('button',name='Download calendar',exact=True)
        with planner.expect_download() as pending:
            download.tap()
        calendar=pending.value
        assert calendar.suggested_filename=='Life-Ledger-2026-12-03-timeline.ics'
        exported=calendar.path().read_bytes().decode().replace('\r\n ', '')
        assert exported.count('BEGIN:VEVENT')==2 and exported.count('BEGIN:VALARM')==1
        assert 'SUMMARY:📖 Read' in exported and 'DTEND:20261203T123500Z' in exported
        assert 'UID:legacy-calendar-id-2026-12-03@life-ledger' in exported
        assert planner.evaluate("!localStorage.getItem('lifeledger:day-mail:v1')")
        planner.get_by_role('button',name='Calendar download options',exact=True).click()
        planner.get_by_label('Reminder time · blank uses the first habit').fill('06:00')
        planner.get_by_role('button',name='Save reminder time',exact=True).click()
        with planner.expect_download() as pending:
            download.click()
        assert 'DTSTART:20261203T110000Z' in pending.value.path().read_text()
        planner.get_by_role('button',name='Calendar download options').click()
        with planner.expect_download() as pending:
            planner.get_by_role('button',name='Download reminder only').click()
        summary=pending.value.path().read_text()
        assert summary.count('BEGIN:VEVENT')==1 and 'DTSTART:20261203T110000Z' in summary and 'BEGIN:VALARM' in summary
        expect(planner.get_by_role('button',name='Send my day')).to_have_count(0)
        assert planner.evaluate('state.days.length') == 0
        planner.reload()
        planner.get_by_label('Timeline date').fill('2026-12-03')
        expect(planner.locator('.lt-marker')).to_contain_text('7:05 AM')
        # Drag the habit from the tray, then pull its grip without changing its start.
        planner.get_by_label('Timeline date').fill('2026-12-04')
        chip = planner.locator('.lt-chip[data-habit-key="Read"]')
        chip.scroll_into_view_if_needed()
        assert chip.evaluate('(el) => getComputedStyle(el).touchAction') == 'none'
        touch = planner_context.new_cdp_session(planner) if ENGINE == 'chromium' else None
        def drag_habit(control, x, y):
            rect = control.bounding_box()
            start_x, start_y = rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] / 2
            if touch:
                touch.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': start_x, 'y': start_y}]})
                for step in range(1, 9):
                    point = {'x': start_x + (x-start_x)*step/8, 'y': start_y + (y-start_y)*step/8}
                    touch.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [point]})
                touch.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                return
            planner.mouse.move(start_x, start_y)
            planner.mouse.down()
            planner.mouse.move(x, y, steps=8)
            planner.mouse.up()
        def day_item():
            return planner.evaluate("LedgerDays.drafts.dayTimelines['2026-12-04'].items[0]")
        def rail_at(minute):
            half = min(1, minute//720)
            track = planner.locator('.lt-half-heading').nth(half).bounding_box()
            # Use the nearest physical CSS pixel on both browser engines.
            return (round(track['x'] + track['width'] * (minute-half*720)/720), round(track['y'] + track['height']/2))
        drag_habit(chip, *rail_at(360))
        expect(chip).to_have_count(0)
        expect(planner.locator('.lt-marker')).to_have_count(1)
        assert abs(day_item()['minute']-360) <= 5 and day_item()['duration'] == 30
        origin_minute = day_item()['minute']
        grip = planner.locator('.lt-grip')
        drag_habit(grip, *rail_at(origin_minute+90))
        planner.wait_for_function("Math.abs(LedgerDays.drafts.dayTimelines['2026-12-04'].items[0].duration-90)<=5")
        dragged_length=day_item()['duration']
        assert day_item()['minute'] == origin_minute
        am, pm = (planner.locator('.lt-track').nth(i).bounding_box() for i in range(2))
        assert am['x']+am['width'] < pm['x'] and abs(am['y']-pm['y']) < 1
        move = planner.locator('.lt-move')
        move.scroll_into_view_if_needed()
        rect = move.bounding_box()
        drag_habit(move, pm['x']+pm['width']/2, rect['y']+rect['height']/2)
        expect(planner.locator('.lt-track').nth(1).locator('.lt-block')).to_have_count(1)
        assert abs(day_item()['minute']-(origin_minute+720)) <= 5
        drag_habit(move, *rail_at(480))
        planner.wait_for_function("Math.abs(LedgerDays.drafts.dayTimelines['2026-12-04'].items[0].minute-480)<=5")
        planner.reload()
        planner.get_by_label('Timeline date').fill('2026-12-04')
        expect(planner.locator('.lt-grip')).to_contain_text(str(dragged_length)+'m')
        expect(chip).to_have_count(0)
        planner.locator('.lt-marker').tap()
        planner.get_by_role('button',name='Remove from this day').click()
        expect(chip).to_be_visible()
        expect(planner.locator('.lt-block')).to_have_count(0)
        planner.get_by_label('Timeline date').fill('2026-12-03')
        expect(chip).to_have_count(0)
        expect(planner.locator('.lt-marker')).to_contain_text('7:05 AM')


        def place(habit, when, minutes):
            planner.locator('.lt-chip').filter(has_text=habit).click()
            planner.get_by_label('Time in Winnipeg').fill(when)
            planner.get_by_label('Duration (minutes)').fill(str(minutes))
            planner.get_by_role('button', name='Place habit', exact=True).click()
            expect(planner.get_by_role('dialog')).to_have_count(0)
            show_block(habit)
        def show_block(habit):
            row=block(habit)
            expect(row).to_be_visible()
            return row
        def block(key):
            return planner.locator('.lt-block').filter(has=planner.locator('.lt-habit-title', has_text=key))
        planner.get_by_label('Timeline date').fill('2026-12-06')
        planner.locator('.lt-chip').filter(has_text='Read').click()
        planner.get_by_label('Time in Winnipeg').fill('11:40')
        planner.get_by_label('Duration (minutes)').fill('60')
        planner.get_by_role('button', name='Place habit', exact=True).click()
        expect(planner.locator('.lt-track').first.locator('.lt-block')).to_have_count(1)
        expect(planner.locator('.lt-track').last.locator('.lt-block')).to_have_count(1)
        expect(planner.locator('.lt-track').first.locator('.lt-grip')).to_have_count(0)
        expect(planner.locator('.lt-track').last.locator('.lt-time-range')).to_have_text('11:40 AM – 12:39 PM')
        assert planner.evaluate("LedgerDays.drafts.dayTimelines['2026-12-06'].items.length") == 1
        # Reproduce the long AM workout and late PM meditation on the same physical clock.
        planner.set_viewport_size({'width':393,'height':852})
        planner.get_by_label('Timeline date').fill('2026-12-05')
        place('Workouts Complete','00:35',575)
        place('Supplements','12:00',30)
        place('Meditation','22:50',30)
        am,pm=(planner.locator('.lt-track').nth(i).bounding_box() for i in range(2))
        ticks=planner.locator('.lt-tick').evaluate_all('els=>els.map(e=>e.getBoundingClientRect().top)')
        assert all(abs(y-(am['y']+i*am['height']/4))<2 for i,y in enumerate(ticks))
        assert abs(block('Workouts Complete').bounding_box()['height']-575*am['height']/720)<2
        assert block('Meditation').bounding_box()['y']>=pm['y']+pm['height']*.73
        bottom=planner.locator('.lt-layout').bounding_box()
        assert ticks[-1]<bottom['y']+bottom['height']
        planner.screenshot(path=str(OUT / f'{ENGINE}-two-clocks.png'))
        def clock_point(half,frac):
            r=planner.locator('.lt-track').nth(half).bounding_box()
            return (round(r['x']+r['width']/2),round(r['y']+frac*r['height']))
        def scheduled(habit):
            return planner.evaluate("""name => LedgerDays.drafts.dayTimelines['2026-12-05'].items.find(i=>i.name===name)""",habit)
        meditation=block('Meditation')
        # Touch the bottom of a minimum-size card, even though its label extends
        # below its 30-minute interval. Release should use the true boundary.
        supplement_rect=block('Supplements').bounding_box()
        drag_habit(meditation.locator('.lt-move'),round(supplement_rect['x']+supplement_rect['width']/2),
                   round(supplement_rect['y']+supplement_rect['height']+2))
        expect(meditation.locator('.lt-start')).to_have_text('12:30 PM')
        # Moving vertically in the PM lane preserves the grab offset and duration.
        handle=meditation.locator('.lt-move')
        h=handle.bounding_box()
        drag_habit(handle,round(h['x']+h['width']/2),round(h['y']+h['height']/2+pm['height']*.25))
        planner.wait_for_function("Math.abs(LedgerDays.drafts.dayTimelines['2026-12-05'].items.find(i=>i.name==='Meditation').minute-930)<4")
        drag_habit(meditation.locator('.lt-move'),*rail_at(753))
        expect(meditation.locator('.lt-start')).to_have_text('12:30 PM')
        expect(block('Supplements').locator('.lt-end')).to_have_text('12:29 PM')
        assert scheduled('Meditation')['duration']==30
        expect(meditation).to_have_class(re.compile('lt-joined-before'))
        grip=meditation.locator('.lt-grip')
        r=grip.bounding_box()
        drag_habit(grip,round(r['x']+r['width']/2),round(r['y']+r['height']/2+pm['height']/8))
        planner.wait_for_function("Math.abs(LedgerDays.drafts.dayTimelines['2026-12-05'].items.find(i=>i.name==='Meditation').duration-120)<4")
        drag_habit(grip,*clock_point(1,1))
        expect(meditation.locator('.lt-end')).to_have_text('11:59 PM')
        assert scheduled('Meditation')['minute']==750 and scheduled('Meditation')['duration']==690
        # Move the body to the opposite column and then pull exactly to noon.
        drag_habit(meditation.locator('.lt-marker'),*clock_point(0,0))
        expect(meditation.locator('.lt-start')).to_have_text('12:00 AM')
        drag_habit(grip,*clock_point(0,1))
        expect(meditation.locator('.lt-end')).to_have_text('11:59 AM')
        assert scheduled('Meditation')['duration']==720
        drag_habit(meditation.locator('.lt-move'),*clock_point(1,0))
        expect(meditation.locator('.lt-start')).to_have_text('12:00 PM')
        assert scheduled('Meditation')['duration']==720
        # Exact minute entry and the same connections are available without dragging.
        meditation.locator('.lt-marker').tap()
        planner.get_by_label('Snap to').select_option(label='Start after Supplements')
        planner.get_by_label('Last minute (inclusive)').fill('12:42')
        expect(planner.get_by_label('Duration (minutes)')).to_have_value('13')
        planner.get_by_role('button',name='Save changes',exact=True).click()
        expect(meditation.locator('.lt-time-range')).to_have_text('12:30 PM – 12:42 PM')
        planner.reload()
        planner.get_by_label('Timeline date').fill('2026-12-05')
        expect(meditation.locator('.lt-end')).to_have_text('12:42 PM')
        planner.set_viewport_size({'width':375,'height':667})
        planner.get_by_label('Timeline date').fill('2026-12-02')
        place('Supplements','08:00',1)
        place('Meditation','08:01',2)
        place('Read','08:01',140)
        expect(planner.locator('.lt-block')).to_have_count(3)
        for habit in ['Supplements','Meditation','Read']:
            row=show_block(habit)
            assert row.bounding_box()['height']>=54
            assert row.evaluate("""b=>{const title=b.querySelector('.lt-habit-title'),date=b.querySelector('.lt-item-date'),time=b.querySelector('.lt-time-range'),emoji=b.querySelector('.lt-move');
                const r=b.getBoundingClientRect(),t=title.getBoundingClientRect(),d=date.getBoundingClientRect(),c=time.getBoundingClientRect();
                return !!emoji.textContent && title.scrollWidth <= title.clientWidth+1 && (t.right<=c.left+1 || t.bottom<=c.top+1) && c.right<=r.right && d.bottom<=r.bottom && t.top>=r.top}""")
        expect(block('Supplements').locator('.lt-time-range')).to_have_text('8:00 AM – 8:00 AM')
        expect(block('Meditation').locator('.lt-item-date')).to_contain_text('Dec 2')
        assert not planner.evaluate("dayEntryFor(todayISO())")
        planner.get_by_role('button', name='Save day template', exact=True).click()
        planner.get_by_label('Template name').fill('Morning')
        planner.get_by_role('button', name='Save template',exact=True).click()
        expect(planner.get_by_role('button',name='Assign template',exact=True)).to_be_enabled()

        def open_checkin(habit):
            face=show_block(habit).locator('.lt-marker')
            face.scroll_into_view_if_needed()
            face.tap()
            face.tap()
        show_block('Supplements').get_by_role('button',name='Mark Supplements complete').tap()
        expect(planner.get_by_role('button',name='Mark complete',exact=True)).to_be_visible()
        assert not planner.evaluate("dayEntryFor(todayISO())")
        planner.get_by_role('button',name='Mark complete',exact=True).tap()
        # Read directly: pressing Continue on an unlock redraws the block and ends the strike-through.
        planner.wait_for_function("document.querySelector('.lt-block.lt-just-closed .lt-habit-title')?.textContent.includes('Supplements')")
        expect(planner.locator('.lt-block.lt-completed')).to_have_count(1)
        expect(block('Supplements').locator('.lt-done-tag')).to_contain_text('Done')
        face=show_block('Meditation').locator('.lt-marker')
        face.scroll_into_view_if_needed()
        rect=face.bounding_box()
        x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
        if touch:
            touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        else:
            planner.mouse.move(x,y)
            planner.mouse.down()
        quantity=planner.get_by_label('Daily total (minutes)')
        expect(quantity).to_have_value('5')
        if touch: touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else: planner.mouse.up()
        planner.get_by_role('button',name='Close',exact=True).tap()
        assert planner.evaluate("!dayEntryFor(todayISO()).units.Meditation")
        open_checkin('Meditation')
        planner.get_by_role('button',name='Increase Meditation').tap()
        planner.get_by_role('button',name='Log 6 minutes').tap()
        expect(block('Meditation').locator('.lt-done-tag')).to_contain_text('6 minutes')
        planner.reload()
        expect(planner.locator('.lt-block.lt-completed')).to_have_count(2)
        planner.screenshot(path=str(OUT / f'{ENGINE}-day-template-checkin.png'))
        planner.locator('#ledger-nav-today').click()
        planner.locator('#ledger-habit-picker').select_option('Meditation')
        expect(planner.get_by_role('textbox',name='Amount for Meditation')).to_have_value('6')
        planner.locator('#ledger-habit-picker').select_option('Supplements')
        planner.get_by_role('button',name='Clear saved check-in: Supplements',exact=True).tap()
        planner.wait_for_function("!dayEntryFor(todayISO()).units.Supplements")
        planner.locator('#ledger-nav-timeline').click()
        expect(block('Supplements').locator('.lt-done-tag')).to_have_count(0)

        planner.get_by_label('Timeline date').fill('2026-12-01')
        place('Comm Drill','14:00',30)
        planner.get_by_label('Timeline date').fill('2026-12-02')
        planner.get_by_role('button',name='Assign template',exact=True).tap()
        dialog=planner.get_by_role('dialog')
        dialog.get_by_label('Assign to date').fill('2026-12-01')
        dialog.get_by_role('button',name='Assign template',exact=True).tap()
        expect(planner.get_by_label('Timeline date')).to_have_value('2026-12-01')
        expect(planner.locator('.lt-block')).to_have_count(4)
        for habit in ['Comm Drill','Supplements','Meditation','Read']:
            expect(planner.locator('.lt-chip').filter(has_text=habit)).to_have_count(0)
        expect(planner.locator('.lt-completed.lt-block')).to_have_count(0)
        assert planner.evaluate("!dayEntryFor('2026-12-01') && dayEntryFor('2026-12-02').units.Meditation === 6")
        open_checkin('Meditation')
        planner.get_by_role('button',name='Log 5 minutes').tap()
        expect(block('Meditation').locator('.lt-done-tag')).to_contain_text('5 minutes')
        open_checkin('Meditation')
        planner.get_by_role('button',name='Clear check-in',exact=True).tap()
        expect(block('Meditation').locator('.lt-done-tag')).to_have_count(0)
        assert planner.evaluate("dayEntryFor('2026-12-02').units.Meditation") == 6
        # An entire day's catalog, concentrated in the morning, stays visible
        # together. The cross-noon habit has one agenda card and two clock marks.
        planner.get_by_label('Timeline date').fill('2026-11-30')
        names=[text.split(' ',1)[1] for text in planner.locator('.lt-chip').all_text_contents()]
        assert len(names)==10
        assert not {'Content Schedule','No Social Media','Chambers Wealth'} & set(names)
        assert 'Board Work' not in names
        for i,name in enumerate(names):
            start=f'{i//2:02}:{30*(i%2):02}' if i<len(names)-1 else '11:50'
            planner.locator('.lt-chip').filter(has_text=name).click()
            planner.get_by_label('Time in Winnipeg').fill(start)
            planner.get_by_role('button',name='Place habit',exact=True).click()
            expect(planner.get_by_role('dialog')).to_have_count(0)
        expect(planner.locator('.lt-card')).to_have_class(re.compile('lt-agenda'))
        expect(planner.locator('.lt-block:visible')).to_have_count(len(names))
        expect(planner.locator('.lt-pages')).to_have_count(0)
        for width,height in [(393,852),(375,667)]:
            planner.set_viewport_size({'width':width,'height':height})
            planner.evaluate('window.scrollTo(0,0)')
            planner.wait_for_function("""count=>{
              const blocks=[...document.querySelectorAll('.lt-block:not([hidden])')],dock=document.querySelector('#ledger-dock').getBoundingClientRect();
              return blocks.length===count && blocks.every(b=>{
                const r=b.getBoundingClientRect(),t=b.querySelector('.lt-habit-title').getBoundingClientRect(),times=b.querySelector('.lt-time-range').getBoundingClientRect();
                return t.height>0 && times.height>0 && times.top>=t.bottom-1 && r.top>=0 && r.bottom<=dock.top+1 && times.bottom<=r.bottom+1;
              });
            }""",arg=len(names),timeout=5000)
        planner.screenshot(path=str(OUT / f'{ENGINE}-whole-day.png'))
        actions=planner.get_by_role('group',name='Day actions')
        undo=actions.get_by_role('button',name='Undo',exact=True)
        save_preset=actions.get_by_role('button',name='Save day template',exact=True)
        assign_preset=actions.get_by_role('button',name='Assign template',exact=True)
        dock_top=planner.locator('#ledger-dock').bounding_box()['y']
        for control in [save_preset,assign_preset,undo,planner.get_by_role('button',name='Download calendar',exact=True)]:
            rect=control.bounding_box()
            assert rect and rect['height']>=44 and 0<=rect['y'] and rect['y']+rect['height']<=dock_top+1, (control,rect,dock_top)
        save_preset.tap()
        expect(planner.get_by_label('Template name')).to_be_visible()
        planner.get_by_role('button',name='Close',exact=True).tap()
        assign_preset.tap()
        expect(planner.get_by_label('Assign to date')).to_be_visible()
        planner.get_by_role('button',name='Close',exact=True).tap()
        with planner.expect_download() as complete_day:
            planner.get_by_role('button',name='Download calendar',exact=True).tap()
        assert complete_day.value.path().read_text().count('BEGIN:VEVENT')==len(names)+1
        # Snap one agenda card immediately after Read and resize it on the PM clock.
        supplements=block('Supplements')
        read_rect=block('Read').bounding_box()
        drop_x=read_rect['x']+read_rect['width']/2
        drop_y=read_rect['y']+read_rect['height']*.8
        move=supplements.locator('.lt-move')
        expect(move).to_be_visible()
        assert move.evaluate("""el=>{
          const b=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        }"""), 'The drag handle must receive touch at its centre'
        drag_habit(move,drop_x,drop_y)
        planner.wait_for_function("""()=>{
          const items=LedgerDays.drafts.dayTimelines['2026-11-30'].items;
          const read=items.find(item=>item.name==='Read');
          return items.find(item=>item.name==='Supplements').minute===read.minute+read.duration;
        }""",timeout=5000)
        drag_habit(supplements.locator('.lt-grip'),*rail_at(900))
        planner.wait_for_function("Math.abs(LedgerDays.drafts.dayTimelines['2026-11-30'].items.find(i=>i.name==='Supplements').minute+LedgerDays.drafts.dayTimelines['2026-11-30'].items.find(i=>i.name==='Supplements').duration-900)<6")
        expect(planner.locator('.lt-block:visible')).to_have_count(len(names))
        check=block('Meditation').get_by_role('button',name='Mark Meditation complete')
        expect(supplements.locator('.lt-end').last).to_have_text(re.compile('PM'))
        check.tap()
        dialog=planner.get_by_role('dialog',name=re.compile('Meditation'))
        expect(dialog.get_by_label('Daily total (minutes)')).to_be_visible(timeout=5000)
        dialog.get_by_label('Daily total (minutes)').fill('5')
        dialog.get_by_role('button',name='Log 5 minutes').tap()
        expect(block('Meditation')).to_have_class(re.compile('lt-completed'))
        planner.reload()
        planner.get_by_label('Timeline date').fill('2026-11-30')
        expect(planner.locator('.lt-block:visible')).to_have_count(len(names))
        expect(block('Meditation')).to_have_class(re.compile('lt-completed'))
        def current_schedule():
            return planner.evaluate("LedgerDays.drafts.dayTimelines[document.querySelector('.lt-date').value]")
        def hold_undo():
            rect=undo.bounding_box()
            x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
            if touch:
                touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
            else:
                planner.mouse.move(x,y)
                planner.mouse.down()
            prompt=planner.get_by_role('dialog',name='Clear this day’s timeline?')
            expect(prompt).to_be_visible()
            if touch:
                touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                planner.mouse.up()
            return prompt
        full_schedule=current_schedule()
        undo.tap()
        planner.wait_for_function("LedgerDays.drafts.dayTimelines['2026-11-30'].items.find(i=>i.name==='Supplements').duration===30")
        assert len(current_schedule()['items'])==10
        expect(block('Meditation')).to_have_class(re.compile('lt-completed'))
        before_clear=current_schedule()
        prompt=hold_undo()
        expect(prompt).to_contain_text('10 scheduled habits')
        prompt.get_by_role('button',name='Keep schedule').tap()
        assert current_schedule()==before_clear
        prompt=hold_undo()
        prompt.get_by_role('button',name='Clear timeline').tap()
        expect(planner.locator('.lt-block')).to_have_count(0)
        expect(planner.locator('.lt-chip')).to_have_count(10)
        expect(planner.get_by_role('button',name='Download calendar',exact=True)).to_be_disabled()
        expect(assign_preset).to_be_enabled()
        assert planner.evaluate("dayEntryFor('2026-11-30').units.Meditation")==5
        planner.get_by_label('Timeline date').fill('2026-12-20')
        expect(undo).to_be_disabled()
        planner.reload()
        planner.get_by_label('Timeline date').fill('2026-11-30')
        undo.tap()
        expect(planner.locator('.lt-block:visible')).to_have_count(10)
        assert current_schedule()==before_clear
        assert current_schedule()!=full_schedule
        expect(block('Meditation')).to_have_class(re.compile('lt-completed'))
        planner.get_by_role('button',name='Calendar download options',exact=True).click()
        planner.get_by_role('button',name='Clear this day…').press('Enter')
        expect(planner.get_by_role('button',name='Keep schedule')).to_be_focused()
        planner.keyboard.press('Escape')
        expect(planner.get_by_role('dialog')).to_have_count(0)
        assert current_schedule()==before_clear
        planner_context.close()
        assert not errors, errors
        print(ENGINE + ': ongoing goals, catch-up, screen boundary, lifetime levels, history and responsive journeys passed')
    finally:
        page.screenshot(path=str(OUT / f'{ENGINE}-final.png'), full_page=True)
        browser.close()


