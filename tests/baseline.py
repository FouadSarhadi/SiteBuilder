"""Strict, immutable preservation checks; never require active index.html to be identical."""
from pathlib import Path
import hashlib, json, re, collections, argparse
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(); parser.add_argument('--references',action='store_true',help='also require every selected visual reference'); args=parser.parse_args()
source=root/'archive/versions/v23.html'; html=source.read_text(encoding='utf-8')
expected=(root/'docs/baseline.sha256').read_text().split()
assert expected[1]=='archive/versions/v23.html',expected
assert hashlib.sha256(source.read_bytes()).hexdigest()==expected[0]
presets=json.JSONDecoder().raw_decode(html.split('const PRESETS=',1)[1])[0]
assert len(presets)==len({p['id'] for p in presets})==96
assert collections.Counter(p['collection'] for p in presets)=={'Original':54,'Studio':30,'Product':12}
assert all(len(p['colors'])==5 and all(re.fullmatch(r'#[0-9a-fA-F]{6}',c) for c in p['colors']) for p in presets)
assert presets==json.loads((root/'docs/palette-inventory.json').read_text())
assert re.findall(r'<section\b[^>]*\bid="([^"]+)"',html)==['home','services','work','studio','approach','pricing','insights','contact']
entries=json.loads((root/'archive/manifest.json').read_text())['entries']
assert sum(e['kind']=='historical-html' for e in entries)==22
assert sum(e['kind']=='immutable-v23' for e in entries)==1
assert len({e['path'] for e in entries})==len(entries)
errors=[]; checked=0
for e in entries:
 if e['kind'] not in ('historical-html','immutable-v23') and not args.references: continue
 p=root/e['path']; checked+=1
 if not p.is_file(): errors.append('missing: '+e['path']); continue
 b=p.read_bytes()
 if len(b)!=e['bytes'] or hashlib.sha256(b).hexdigest()!=e['sha256']: errors.append('mismatch: '+e['path'])
assert not errors,'\n'.join(errors)
print(f'PASS: immutable v23, exact palette/section inventory, {checked} manifest files verified.')
