"""Draws shared/glance-art.json: the glow, icons and lettering for the Glance iPhone widget (Scriptable cannot blur or load fonts).
No personal data. Icons: Lucide (ISC). Lettering: Chakra Petch (OFL). Usage: python3 atlas/tools/glance-art.py <lucide-static/icons folder>"""
import base64, json, math, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[2]; ICONS = Path(sys.argv[1])
CY, GO, MI, VI = '#5fe6ff', '#ffc77e', '#7dffc4', '#c6adff'
# Habit names as Life Ledger stores them. Anything else gets the star.
HABITS = {'Run / Work Out':'dumbbell','Supplements':'pill','Meditation':'flower-2','Read':'book-open','YouTube Strategy':'video','Communication Drill':'mic','Chambers Wealth':'briefcase-business','Prep For Next Day':'list-checks','Household Chore':'house','Money Check-In':'wallet','No Social Media':'phone-off','Walk Hud':'dog','August’s Development':'baby','*':'star'}
def pt(c, r, a): a = math.radians(a); return c + r * math.cos(a), c + r * math.sin(a)
def icon(name, c, s, color, w):
    t = (ICONS / f'{name}.svg').read_text(); b = t[t.index('>', t.index('<svg')) + 1:t.rindex('</svg>')]
    return f'<g transform="translate({c - s / 2} {c - s / 2}) scale({s / 24})" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{b}</g>'
def tone(k):
    return dict(c=dict(a='#d9faff', b=CY, d='#1493c4', core='#1b86a5', mid='#0a3448', low='#04121b', edge='#c9f6ff', glow='#0c7ea6', n1='#ffffff', n2='#9fdcf0'),
                g=dict(a='#fff1d6', b=GO, d='#c9803a', core='#a8713a', mid='#3f2a14', low='#140c05', edge='#ffe9c9', glow='#a8691f', n1='#fff6e6', n2='#ffcf8e'))[k]
def defs(k):
    t = tone(k)
    return f'''<defs><filter id="s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter><filter id="m" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter><filter id="l" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="34"/></filter>
<linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{t['a']}"/><stop offset=".45" stop-color="{t['b']}"/><stop offset="1" stop-color="{t['d']}"/></linearGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{t['n1']}"/><stop offset="1" stop-color="{t['n2']}"/></linearGradient>
<radialGradient id="o"><stop offset="0" stop-color="{t['core']}"/><stop offset=".55" stop-color="{t['mid']}"/><stop offset="1" stop-color="{t['low']}"/></radialGradient></defs>'''
def stage(k, w, h, cx, cy, z): # backdrop with the core baked in; z scales the core
    t = tone(k); c = 110; s = ''.join('<path d="M%.2f %.2fL%.2f %.2f"/>' % (*pt(c, 96, i * 3), *pt(c, 92 if i % 5 else 88, i * 3)) for i in range(120))
    core = f'<circle cx="{c}" cy="{c}" r="96" fill="none" stroke="{t['b']}" opacity=".35"/><g stroke="{t['b']}" stroke-width=".9" opacity=".55">{s}</g><circle cx="{c}" cy="{c}" r="82" fill="{t['b']}" opacity=".32" filter="url(#m)"/><circle cx="{c}" cy="{c}" r="82" fill="url(#o)"/><circle cx="{c}" cy="{c}" r="82" fill="none" stroke="{t['b']}" stroke-width="7" opacity=".85" filter="url(#s)"/><circle cx="{c}" cy="{c}" r="82" fill="none" stroke="{t['edge']}" stroke-width="1.7"/>'
    return w, h, defs(k) + f'<rect width="{w}" height="{h}" fill="#03080d"/><circle cx="{cx}" cy="{cy}" r="{150 * z}" fill="{t['glow']}" opacity=".36" filter="url(#l)"/><g transform="translate({cx - c * z} {cy - c * z}) scale({z})">{core}</g>'
STAGES = {'large': (360, 378, 180, 189, 1), 'medium': (360, 168, 84, 84, .72), 'small': (360, 360, 180, 162, 1.3)}
def lit(k): t = tone(k); return 80, 80, defs(k) + f'<circle cx="40" cy="40" r="20" fill="{t["b"]}" opacity=".8" filter="url(#m)"/><circle cx="40" cy="40" r="20" fill="url(#f)"/><circle cx="40" cy="40" r="19.4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>'
NEXT = (92, 92, defs('g') + f'<circle cx="46" cy="46" r="25" fill="{GO}" opacity=".62" filter="url(#m)"/><circle cx="46" cy="46" r="24.6" fill="#1b1409"/><circle cx="46" cy="46" r="24.6" fill="none" stroke="{GO}" stroke-width="2.5"/>')
DIM = (44, 44, '<circle cx="22" cy="22" r="19" fill="#07151e" stroke="#3a7189" stroke-width="1.4"/>')
def word(t, size, fill, k='c'): # tight box; the width comes back with the picture
    return t, size, defs(k) + f'<text x="0" y="{size * .8:.2f}" font-family="D" font-size="{size}" fill="{fill}">{t}</text>'
with sync_playwright() as p:
    page = p.chromium.launch(args=['--allow-file-access-from-files']).new_page(device_scale_factor=3, viewport={'width': 600, 'height': 600})
    (ROOT / 'atlas/tools/.art.html').write_text(f'<style>@font-face{{font-family:D;src:url(../../shared/fonts/chakra-petch-600.ttf)}}body{{margin:0}}svg{{display:block}}</style><p style="font-family:D">1</p>')
    page.goto((ROOT / 'atlas/tools/.art.html').as_uri()); page.evaluate('document.fonts.load("20px D")'); page.evaluate('document.fonts.ready')
    def shot(w, h, body, scale=1, jpeg=False):
        page.evaluate('h=>{document.body.innerHTML=h}', f'<svg xmlns="http://www.w3.org/2000/svg" width="{w * scale}" height="{h * scale}" viewBox="0 0 {w} {h}">{body}</svg>')
        clip = dict(x=0, y=0, width=w * scale, height=h * scale)
        raw = page.screenshot(clip=clip, type='jpeg', quality=90) if jpeg else page.screenshot(clip=clip, omit_background=True)
        return base64.b64encode(raw).decode()
    def text(t, size, fill, k='c'):
        t, size, body = word(t, size, fill, k); w = page.evaluate('([t,s])=>{const c=document.createElement("canvas").getContext("2d");c.font=s+"px D";return c.measureText(t).width}', [t, size])
        return [shot(math.ceil(w) + 1, size, body), round(w, 2)]
    art = {'stage': {f: {k: shot(*stage(k, *a), scale=.85, jpeg=True) for k in 'cg'} for f, a in STAGES.items()}, 'lit': {k: shot(*lit(k), scale=.8) for k in 'cg'}, 'next': shot(*NEXT, scale=.8), 'dim': shot(*DIM),
           'icon': {h: [shot(24, 24, icon(n, 12, 24, c, w)) for c, w in (('#04222d', 2.3), (GO, 2.1), ('#a8d3e2', 1.9))] for h, n in HABITS.items()},
           'big': {k: {d: text(d, 92, 'url(#n)', k) for d in '0123456789'} for k in 'cg'},
           'num': {k: {d: text(d, 30, c) for d in '0123456789–'} for k, c in (('gold', GO), ('mint', MI), ('violet', VI))},
           'day': [text(d, 25, '#f2fbff') for d in ('Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')]}
(ROOT / 'atlas/tools/.art.html').unlink()
out = ROOT / 'shared/glance-art.json'; out.write_text(json.dumps(art, separators=(',', ':'), ensure_ascii=False)); print(out.stat().st_size, 'bytes')
