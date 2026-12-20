#!/usr/bin/env python3
"""배포 전 금지어 검사 — 걸리면 0이 아닌 값으로 끝나 push 를 멈춘다(12-21 사장님 「루벡스라는 단어 다 빼」).
화면에 보이는 글자·alt·title·meta 만 본다(파일·폴더 이름의 louvex 는 주소라 그대로)."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
WORDS = ['루벡스', 'LOUVEX', 'Louvex', '진호', 'jinhopanel']
bad = []
for f in ROOT.rglob('*'):
    if f.suffix not in {'.html', '.js', '.xml', '.json', '.txt', '.webmanifest'} or '.git' in f.parts or 'tools' in f.parts:
        continue
    t = f.read_text(encoding='utf-8', errors='ignore')
    t = re.sub(r'(?:src|href|srcset|content|data-[a-z-]+)="[^"]*(?:\.(?:webp|jpg|png|pdf|css|js|html)|/)[^"]*"', '', t)  # 주소 속 louvex 는 빼고 본다
    t = re.sub(r"['\"][^'\"\s]*louvex[^'\"\s]*['\"]", '', t)
    for w in WORDS:
        for m in re.finditer(re.escape(w), t):
            bad.append(f'{f.relative_to(ROOT)}: 「{w}」 … {t[max(0,m.start()-25):m.end()+25]!r}')
print('\n'.join(bad[:40]) or '금지어 0건')
sys.exit(1 if bad else 0)
