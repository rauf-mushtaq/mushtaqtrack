# Builds the web part of the iPhone and iPad app (ios-app/www) from this
# repository's index.html. Apple doesn't allow an app to download code, and the
# app should work offline, so everything it runs is put in the app:
#   - three.js, Ammo.js and the Firebase libraries go in vendor/,
#   - the fonts go in fonts/ (with their licences),
#   - the web-app install parts (manifest, icons, service worker) are left out,
#   - the online features stay on (online.js and online-config.js, Firebase),
#     shared with the hosted page,
#   - the website's card shop for the Pro cars (webshop.js, Stripe) is left out:
#     the app sells them through Apple, as Apple requires.
# With --sync it then runs `npx cap sync ios` (Capacitor, Node 24 or newer: set
# CAP to another command to run it some other way), which copies www into the
# Xcode project, and puts a copy of Capacitor's iOS sources where Capacitor
# leaves a link into node_modules, so the Xcode project in ios-app/ios builds on
# a Mac with nothing but Xcode.
# Usage: python3 tools/build_ios.py [--sync]   (or `npm run build` in ios-app)
import os, pathlib, re, shlex, shutil, subprocess, sys, urllib.request

root = pathlib.Path(__file__).resolve().parent.parent
www = root / 'ios-app' / 'www'
html = (root / 'index.html').read_text(encoding='utf-8')
online = (root / 'online.js').read_text(encoding='utf-8')

THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
AMMO = 'https://cdn.jsdelivr.net/npm/three@0.110.0/examples/js/libs/ammo.js'
FIREBASE = 'https://www.gstatic.com/firebasejs/10.14.1/'
FIREBASE_FILES = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js', 'firebase-database-compat.js']
FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&family=Barlow:wght@400;600&family=Azeret+Mono:wght@500;700&display=swap'
FONT_LICENCES = {'Chakra Petch': 'chakrapetch', 'Barlow': 'barlow', 'Azeret Mono': 'azeretmono'}
MEDIA = ['agent-theme.mp3', 'music-menu.mp3', 'music-race.mp3', 'music-night.mp3', 'music-breaks.mp3', 'music-rock.mp3']

def fetch(url, ua=None):
    req = urllib.request.Request(url, headers={'User-Agent': ua} if ua else {})
    with urllib.request.urlopen(req, timeout=60) as r: return r.read()

def swap(text, a, b):
    assert text.count(a) == 1, 'not found once: ' + a[:70]
    return text.replace(a, b)

html = swap(html, f'<script src="{THREE}"></script>', '<script src="vendor/three.min.js"></script>')
html = swap(html, f'<script src="{AMMO}"></script>', '<script src="vendor/ammo.js"></script>')
html = swap(html, '<link rel="manifest" href="manifest.webmanifest">\n', '')
html = swap(html, '<link rel="apple-touch-icon" href="icon-180.png">\n', '')
html = swap(html, '<script src="webshop.js"></script>\n', '')
html = swap(html, '<!-- The online features on GitHub Pages, through Firebase (see README.md). -->\n', '')
# The hooks the website's tests use aren't needed in the app.
hooks = re.findall(r'\n// Debug/test hooks\.\nwindow\.__mt = \{[^\n]*\};\n', html)
assert len(hooks) == 1, 'the test hooks were not found once'
html = html.replace(hooks[0], '\n')
html = swap(html, "<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>\n", '')
html = swap(html, '<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
html = swap(html, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '')
html = swap(html, f'<link rel="stylesheet" href="{FONTS_CSS}">', '<link rel="stylesheet" href="fonts/fonts.css">')
online = swap(online, f"const SDK = '{FIREBASE}';", "const SDK = 'vendor/firebase/';")
# Nothing else may come from the web (the online features talk to Firebase, but run no downloaded code).
left = sorted(set(re.findall(r'(?:src|href)="(https?://[^"]+)"', html)))
assert not left, 'still loaded from the web: ' + ', '.join(left)

if www.exists(): shutil.rmtree(www)
(www / 'vendor' / 'firebase').mkdir(parents=True)
(www / 'fonts').mkdir()
(www / 'index.html').write_text(html, encoding='utf-8')
(www / 'online.js').write_text(online, encoding='utf-8')
shutil.copy(root / 'online-config.js', www / 'online-config.js')
for m in MEDIA: shutil.copy(root / m, www / m)
(www / 'vendor' / 'three.min.js').write_bytes(fetch(THREE))
(www / 'vendor' / 'ammo.js').write_bytes(fetch(AMMO))
for f in FIREBASE_FILES: (www / 'vendor' / 'firebase' / f).write_bytes(fetch(FIREBASE + f))

# The fonts: Google's stylesheet (asked for as Safari, so it lists woff2 files),
# with each font file saved next to it.
css = fetch(FONTS_CSS, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1').decode('utf-8')
urls = sorted(set(re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css)))
assert urls, 'no font files in the stylesheet'
for i, u in enumerate(urls):
    name = f'font-{i:02d}' + (pathlib.PurePosixPath(u).suffix or '.woff2') # (Google's links may have no extension; Safari is sent woff2)
    (www / 'fonts' / name).write_bytes(fetch(u))
    css = css.replace(u, name)
(www / 'fonts' / 'fonts.css').write_text(css, encoding='utf-8')
for family, folder in FONT_LICENCES.items():
    (www / 'fonts' / f'OFL-{folder}.txt').write_bytes(fetch(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{folder}/OFL.txt'))

(www / 'THIRD-PARTY.txt').write_text(
    'three.js r128 (vendor/three.min.js): MIT licence, Copyright 2010-2021 three.js authors. https://github.com/mrdoob/three.js\n'
    'Ammo.js (vendor/ammo.js, as shipped with three.js 0.110.0): zlib licence, a port of the Bullet physics engine. https://github.com/kripken/ammo.js\n'
    'Firebase JavaScript SDK 10.14.1 (vendor/firebase/): Apache License 2.0, Copyright Google LLC. https://github.com/firebase/firebase-js-sdk\n'
    'Fonts Chakra Petch, Barlow and Azeret Mono (fonts/): SIL Open Font License 1.1, licence texts in fonts/OFL-*.txt.\n'
    'Music (music-menu.mp3, music-race.mp3, music-night.mp3, music-breaks.mp3, music-rock.mp3): original, made for the game (tools/music.py).\n'
    'Music (agent-theme.mp3): "Classy and Dangerous" by Luis_Humanoide, from Pixabay, under the Pixabay Content License. https://pixabay.com/service/license-summary/\n',
    encoding='utf-8')
files = [p for p in www.rglob('*') if p.is_file()]
print(f'{www}: {len(files)} files, {sum(p.stat().st_size for p in files) / 1e6:.1f} MB')

if '--sync' in sys.argv:
    app = root / 'ios-app'
    subprocess.run(shlex.split(os.environ.get('CAP', 'npx cap')) + ['sync', 'ios'], cwd=app, check=True, env={**os.environ, 'CI': '1'})
    link = app / 'ios' / 'App' / 'CapApp-SPM' / 'symlinks' / 'capacitor-ios'
    src = app / 'node_modules' / '@capacitor' / 'ios'
    if link.is_symlink() or link.exists():
        if link.is_symlink(): link.unlink()
        else: shutil.rmtree(link)
    link.mkdir(parents=True)
    for name in ('Package.swift', 'LICENSE'): shutil.copy(src / name, link / name)
    shutil.copytree(src / 'Sources', link / 'Sources')
    print(f'Capacitor {__import__("json").loads((src / "package.json").read_text())["version"]} iOS sources copied into {link.relative_to(root)}')

