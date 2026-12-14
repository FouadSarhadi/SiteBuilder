"""Active site invariants, independent of immutable historical bytes."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
presets=json.JSONDecoder().raw_decode(html.split('const PRESETS=',1)[1])[0]
ids=[p['id'] for p in presets]
assert len(ids)==len(set(ids)), 'Duplicate palette IDs'
baseline=json.loads((root/'docs/palette-inventory.json').read_text())
assert {p['id'] for p in baseline} <= set(ids), 'Baseline palette missing; deliberate removal needs a decision and contract update'
assert all(len(p['colors'])==5 and all(re.fullmatch(r'#[0-9a-fA-F]{6}',c) for c in p['colors']) for p in presets)
sections=re.findall(r'<section\b[^>]*\bid="([^"]+)"',html)
assert set(['home','services','work','studio','approach','pricing','insights','contact']) <= set(sections)
assert len(sections)==len(set(sections))
print(f'PASS: active palette/section invariants ({len(ids)} palettes, {len(sections)} section IDs).')
