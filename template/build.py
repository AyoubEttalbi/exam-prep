#!/usr/bin/env python3
"""python3 template/build.py SRC_DIR OUT.html
SRC_DIR holds meta.json {title,brand,sub,prefix}, body.html (<section>s + <footer>), data.js (PAST, MOCK, CHECKS, CARDS)."""
import sys,json,pathlib,subprocess,tempfile,re
from html.parser import HTMLParser
here=pathlib.Path(__file__).parent; d=pathlib.Path(sys.argv[1]); out=pathlib.Path(sys.argv[2])
r=lambda p:p.read_text(encoding='utf8')
m=json.loads(r(d/'meta.json')); body=r(d/'body.html'); data=r(d/'data.js'); engine=r(here/'engine.js')
html=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{m['title']}</title>
<style>
{r(here/'style.css')}</style>
</head>
<body>
<div class="layout">
<nav>
 <div class="brand">{m['brand']}</div>
 <div class="sub">{m['sub']}</div>
 <div class="bar"><i id="pfill"></i></div>
 <div id="ptext"></div>
 <label class="width">Page width: <output id="wval"></output><input id="wrange" type="range" min="700" max="1600" step="20"></label>
 <div id="toc"></div>
</nav>
<main>
{body}
</main>
</div>
<script>
const PREFIX={json.dumps(m['prefix'])};
{data}</script>
<script>
{engine}</script>
</body>
</html>
'''
errs=[]
class P(HTMLParser):
    void={'meta','br','input','img','hr','link'}
    s=[]
    def handle_starttag(s,t,a):
        if t not in s.void: s.s.append(t)
    def handle_startendtag(s,t,a): pass
    def handle_endtag(s,t):
        if s.s and s.s[-1]==t: s.s.pop()
        else: errs.append(f'line {s.getpos()[0]}: unexpected </{t}> (open: {s.s[-3:]})')
p=P(); p.feed(html)
if p.s: errs.append(f'unclosed: {p.s}')
with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False) as f: f.write(f'const PREFIX="x";\n{data}\n{engine}')
c=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
if c.returncode: errs.append(c.stderr)
# every question: valid right-answer indexes
t=f.name+'.chk.js'
pathlib.Path(t).write_text(data+'''
const all=[...PAST,...MOCK,...Object.values(CHECKS).flat()];
all.forEach(q=>{if(q.length!==4||!q[2].length||q[2].some(i=>!(i>=0&&i<q[1].length)))console.log('bad question: '+q[0])});
console.log(`past ${PAST.length} mock ${MOCK.length} checks ${Object.keys(CHECKS).length} cards ${CARDS.length}`);''',encoding='utf8')
c=subprocess.run(['node',t],capture_output=True,text=True); print(c.stdout+c.stderr)
if c.returncode or 'bad question' in c.stdout: errs.append('data.js problem')
for k in re.findall(r'data-check="(\w+)"',body):
    if not re.search(rf'\b{k}\s*:',data): errs.append(f'data-check {k} has no CHECKS entry')
ids=re.findall(r'\bid="([^"]+)"',body); dup={i for i in ids if ids.count(i)>1}
if dup: errs.append(f'duplicate ids {dup}')
if errs: print('\n'.join(errs)); sys.exit(1)
out.write_text(html,encoding='utf8'); print('OK',out,len(html),'chars')
