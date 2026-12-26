"""Refresh the Web App file list after editing scripts, styles or asset packs."""
from pathlib import Path
import hashlib, json, re

here=Path(__file__).resolve().parent
file=here/'index.html'
def digest(name):
    return hashlib.sha256((here/name).read_bytes()).hexdigest()
source=file.read_text()
source=re.sub(r'(?:src|href)="([\w./-]+\.(?:js|css|webmanifest|png))(?:\?[^"]*)?"',
              lambda m:m[0].split('=')[0]+'="'+m[1]+'?v='+digest(m[1])[:12]+'"', source)
file.write_text(source)
# The same upgrade page can open a featured legendary immediately,
# including on devices still running the previous cached launcher.
(here/'legends.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#legends/276">View legends'))
(here/'arena.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#arena">Enter the arena'))
(here/'cup.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#cup">Enter the Crown Cup'))
(here/'playtime.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#playtime">Open Playtime'))
(here/'spar.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#spar">Try First Clash'))
(here/'showdown.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#showdown">Enter Showdown'))
(here/'squall.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#squall">Watch The Great Squall'))
(here/'cinema.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#cinema">Open the story cinema'))
(here/'harbour.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#harbour">Open Harbour tales'))
(here/'camp.html').write_text((here/'play.html').read_text().replace(
    '<a href="./">Open the game', '<a href="./#camp">Open Campfire stories'))
# Give feature launches a fresh document URL even before a previously
# installed worker understands fragment-only routes.
for feature,caption in [('captains','Meet the captains'),('trailrun','Start a Trail Run')]:
    launcher=feature+'.html'
    target='./?v='+digest('index.html')[:12]+'#'+feature
    (here/launcher).write_text((here/'play.html').read_text().replace(
        "const destination = launcher===", f"const destination = launcher==='{launcher}'?'{target}':launcher===").replace(
        '<a href="./">Open the game',f'<a href="{target}">{caption}'))
names=['index.html','trailrun.html','captains.html','camp.html','harbour.html','cinema.html','squall.html','showdown.html','spar.html','playtime.html','play.html','legends.html','arena.html','cup.html']
for item in re.findall(r'(?:src|href)="([^"]+)"',source):
    if item not in names:names.append(item)
for item in sorted(here.rglob('*')):
    name=item.relative_to(here).as_posix()
    if item.suffix not in ('.svg','.ttf','.webp','.png','.mp3') and not (name.startswith('stage/') and item.suffix in ('.jpg','.json')): continue
    if name.startswith('front/') and not re.fullmatch(r'front/[369](?:-attack|-awake|-coil)?\.webp',name):continue
    if name.startswith('voices/') and not re.fullmatch(r'voices/[45](?:-attack)?\.webp',name):continue
    if name not in [n.split('?')[0] for n in names]:
        names.append(name+'?v='+digest(name)[:12] if name.startswith(('wayhouses/','captains/','landforms/')) else name)
# Paintings for the Lee are optional. List the ones that exist, so the game asks
# only for files that are there and draws the rest itself.
(here/'far').mkdir(exist_ok=True)
paintings={p.stem:p.name for p in sorted((here/'far').iterdir()) if p.suffix in ('.webp','.jpg','.png')}
(here/'far'/'index.json').write_text(json.dumps({'files':paintings},indent=1)+'\n')
for item in ['far/index.json']+['far/'+n for n in paintings.values()]:
    if item not in [n.split('?')[0] for n in names]:names.append(item)
data=json.loads((here/'art-index.json').read_text())
# Keep historic packs in source, but skip retired drawings on device.
if 'roster/282.webp' in data['art']:
    retired=re.compile(r'(?:(?:pose|mon|formed|chorus)/[0-9]+|(?:fern|coral|cinder|haven)/a[0-9]+|cinder/r7)\.webp')
    data['art']={p:v for p,v in data['art'].items() if not retired.fullmatch(p)}
    active={v[0] for v in data['art'].values()}
    data['packs']={p:v for p,v in data['packs'].items() if p in active}
# Wildfront shares the legacy game's stylesheet directory. Concatenating in
# document order preserves the entire cascade and all relative artwork URLs,
# without asking the phone to schedule 63 separate stylesheet requests.
styles=re.findall(r'<link rel="stylesheet" href="([^"]+)">',source)
bundle='mobile-shell.css'
parts=[]
for link in styles:
    name=link.split('?')[0]
    css=(here/name).read_text()
    if re.search(r'@(?:import|charset)\b',css,re.I):
        raise ValueError('Cannot bundle a stylesheet with an import or charset: '+name)
    parts.append('/* '+name+' */\n'+css.rstrip()+'\n')
(here/bundle).write_text(''.join(parts))
bundle_link=bundle+'?v='+digest(bundle)[:12]
# Keep legacy CSS available for older versions and install only the bundle
# in the branded shell. No optional artwork or save data is removed.
data['files']=names
data['wildfrontFiles']=[p for p in names if p not in styles]+[bundle_link]
version=''.join(digest(p.split('?')[0]) for p in names+['sw.js','art-index.json',bundle])
data['version']=hashlib.sha256(version.encode()).hexdigest()[:16]
print(data['version'],len(names),'app files,',len(data['packs']),'art packs')

# Publish a clean, same-origin Wildfront entry point without copying the art
# packs. Keep older bookmarks and installed apps on the same source release.
public=here.parent/'wildfront'
public.mkdir(exist_ok=True)
manifest=json.loads((here/'app.webmanifest').read_text())
for icon in manifest['icons']:
    icon['src']='../wildsong/'+icon['src']
webapp=json.dumps(manifest,indent=2,ensure_ascii=False)+'\n'
(public/'app.webmanifest').write_text(webapp)
def public_url(m):
    attr,url=m.groups()
    if url.startswith('app.webmanifest?'):
        url='app.webmanifest?v='+hashlib.sha256(webapp.encode()).hexdigest()[:12]
    else:
        url='../wildsong/'+url
    return attr+'="'+url+'"'
# Avoid <base> here. Inline SVG gradients, masks and animated paths refer
# to the current document. A base tag would break their local references.
first_style=True
def bundle_styles(match):
    global first_style
    if not first_style:return ''
    first_style=False
    return '<link rel="stylesheet" href="'+bundle_link+'">'
page=re.sub(r'<link rel="stylesheet" href="[^"]+">',bundle_styles,source)
entry=re.sub(r'(src|href)="([^"]+)"',public_url,page)
# Players can read which release they have. The date stays with its version.
import datetime
was=re.search(r'name="wildfront-version" content="([^"]+)"',(public/'index.html').read_text() if (public/'index.html').exists() else '')
stamp=was[1] if was and was[1].endswith(data['version'][:7]) else datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))).strftime('%b %-d, %-I:%M %p')+' · '+data['version'][:7]
entry=entry.replace('name="wildfront-version" content="Development copy"','name="wildfront-version" content="'+stamp+'"')
# An active worker serves the exact HTML paired with its versioned assets.
data['entry']=[source,entry]
(here/'catalog.js').write_text('// Generated by release.py. Offsets refer to uncompressed WebP bytes in art/.\nconst GAME = '+json.dumps(data,separators=(',',':'))+';\n')
(public/'index.html').write_text(entry)
for launcher in ['play.html','captains.html','trailrun.html']:
    (public/launcher).write_text((here/launcher).read_text().replace(
    'src="dawn/wildfront.svg"','src="../wildsong/dawn/wildfront.svg"'))
(public/'sw.js').write_text(
    "'use strict';\n// Wildfront "+data['version']+"\n"
    "self.wildfrontAssets = new URL('../wildsong/', self.registration.scope).href;\n"
    "importScripts('../wildsong/sw.js');\n")
