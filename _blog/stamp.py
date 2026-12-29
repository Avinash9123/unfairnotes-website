"""Run after changing anything in css/ or js/, before publishing.
Adds a short code from each file's contents to its links, so returning visitors never get an old saved copy."""
import glob, hashlib, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
code = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8] for f in glob.glob('css/*.css') + glob.glob('js/*.js')}
for page in glob.glob('*.html') + glob.glob('blog/*.html'):
    old = open(page, encoding='utf-8').read()
    new = re.sub(r'((?:href|src)="/?)((?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={code[m[2]]}"' if m[2] in code else m[0], old)
    if new != old: open(page, 'w', encoding='utf-8').write(new)
print(code)
