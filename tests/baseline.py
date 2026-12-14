"""Preservation checks, Python stdlib only. Run from any directory."""
from pathlib import Path
import hashlib, json, re, collections
root=Path(__file__).resolve().parents[1]
source=root/'index.html'; html=source.read_text(encoding='utf-8')
assert hashlib.sha256(source.read_bytes()).hexdigest()==(root/'docs/baseline.sha256').read_text().split()[0]
presets=json.JSONDecoder().raw_decode(html.split('const PRESETS=',1)[1])[0]
assert len(presets)==len({p['id'] for p in presets})==96
assert collections.Counter(p['collection'] for p in presets)=={'Original':54,'Studio':30,'Product':12}
assert all(len(p['colors'])==5 and all(re.fullmatch(r'#[0-9a-fA-F]{6}',c) for c in p['colors']) for p in presets)
assert presets==json.loads((root/'docs/palette-inventory.json').read_text())
sections=re.findall(r'<section\b[^>]*\bid="([^"]+)"',html)
assert sections==['home','services','work','studio','approach','pricing','insights','contact'], sections
assert len(list((root/'archive/versions').glob('*.html')))==22
print('PASS: SHA-256, 96 unique palettes and exact inventory, eight section IDs, 22 historic HTML files.')
