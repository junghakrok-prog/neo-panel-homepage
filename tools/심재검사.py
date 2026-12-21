#!/usr/bin/env python3
"""배포 전 심재 검사 — 쪽 이름의 심재 = 그 쪽 모든 그림의 심재(12-21 사장님 「그라스울패널에 회색 eps 심재 보이면 안 되지」).
1) 대응표(tools/심재대응표.json): 쪽별로 쓰는 판넬 그림 하나하나를 사람이 눈으로 확인한 심재와 파일 지문(md5)으로 적어 둔다.
   표에 없는 새 그림이나, 확인 뒤 바뀐 그림이 쪽에 걸리면 멈춘다 → 눈으로 확인하고 `--기록` 으로 표를 갱신.
2) 색 검사: 그라스울 쪽 입체 그림에서 판 가장자리(오른쪽 끝 띠)에 회색 알갱이가 많으면 멈춘다.
걸리면 0이 아닌 값으로 끝나 push 를 멈춘다."""
import hashlib, json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
TABLE = ROOT / 'tools' / '심재대응표.json'
PAGES = {'glass_panel.html': '그라스울', 'eps_panel.html': 'EPS', 'urethane_panel.html': '우레탄'}
SKIP = re.compile(r'img/p/site/|img/brand/|img/model/')

def page_images(page):
    t = (ROOT / page).read_text(encoding='utf-8')
    found = set(re.findall(r'(?:src|srcset|href)="(img/p/[^"\s]+\.(?:png|webp|jpg))', t))
    return sorted(f for f in found if not SKIP.search(f))

def md5(p):
    return hashlib.md5((ROOT / p).read_bytes()).hexdigest()

def edge_gray_ratio(path):
    """오른쪽 끝 띠(행마다 가장 오른쪽 비흰색 픽셀에서 안쪽 10px)의 회색 알갱이 비율."""
    try:
        from PIL import Image
        import numpy as np
    except ImportError:
        return None
    a = np.asarray(Image.open(ROOT / path).convert('RGB')).astype(int)
    h, w, _ = a.shape
    if h < 300 or w < 300:  # 단면 도면·작은 그림은 건너뜀
        return None
    nonwhite = a.min(2) < 235
    sat = a.max(2) - a.min(2)
    grayish = (sat < 28) & (a.mean(2) > 70) & (a.mean(2) < 225)
    yellow = (a[..., 0] > 170) & (a[..., 1] > 130) & (a[..., 2] < 150) & (a[..., 0] - a[..., 2] > 50)
    g = y = 0
    for r in range(int(h * .15), int(h * .85)):
        xs = np.where(nonwhite[r])[0]
        if len(xs) < 20:
            continue
        x1 = xs.max()
        band = slice(max(x1 - 10, 0), x1 - 2)
        g += grayish[r, band].sum(); y += yellow[r, band].sum()
    return g / max(g + y, 1)

def main():
    table = json.loads(TABLE.read_text(encoding='utf-8')) if TABLE.exists() else {}
    record = '--기록' in sys.argv
    bad = []
    for page, core in PAGES.items():
        for img in page_images(page):
            if record:
                table.setdefault(page, {})[img] = {'심재': core, 'md5': md5(img)}
                continue
            row = table.get(page, {}).get(img)
            if not row:
                bad.append(f'{page}: {img} — 대응표에 없음(눈으로 심재 확인 뒤 --기록)')
            elif row['심재'] != core:
                bad.append(f'{page}: {img} — 표의 심재 {row["심재"]} ≠ 쪽 심재 {core}')
            elif row['md5'] != md5(img):
                bad.append(f'{page}: {img} — 확인 뒤 그림이 바뀜(다시 확인 뒤 --기록)')
            if core == '그라스울' and img.endswith('.png'):
                r = edge_gray_ratio(img)
                if r is not None and r > .35:
                    bad.append(f'{page}: {img} — 판 가장자리 회색 알갱이 {r:.0%}(그라스울 쪽에 EPS 심재 의심)')
    if record:
        TABLE.write_text(json.dumps(table, ensure_ascii=False, indent=1), encoding='utf-8')
        print('대응표 기록', sum(len(v) for v in table.values()), '장')
        return 0
    print('\n'.join(bad) or '심재 검사 통과 — ' + ', '.join(f'{p} {len(page_images(p))}장' for p in PAGES))
    return 1 if bad else 0

sys.exit(main())
