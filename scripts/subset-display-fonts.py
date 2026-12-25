#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
홈과 목록 페이지의 제목용 글꼴에서 필요한 문자만 추출한다.

두 글꼴 모두 한 가지 굵기로 7천 자 이상을 제공하지만 제목에만 쓰이므로
실제로 쓰는 수백 자만 WOFF2로 압축하면 글꼴마다 수백 KB면 충분하다.

문자 수집 대상(문구를 바꾸면 npm run fonts:display를 다시 실행한다):
- personal/ 및 showcase 프로필의 site.ts와 links.ts에 있는 모든 문자열
- 모든 글의 메타데이터(제목, 설명, 분류, 태그는 페이지 제목에도 쓰인다)
- ASCII 인쇄 가능한 문자와 자주 쓰는 중국어 문장 부호
"""

import re
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent

FONTS = [
    ("fonts-src/baige-tianxing.ttf", "public/fonts/custom/baige-tianxing.woff2"),
    (
        "fonts-src/wo-yu-jian-ni.ttf",
        "public/fonts/custom/wo-yu-jian-ni.woff2",
    ),
]

# 영문 제목용 글꼴에는 라틴 문자만 포함한다.
FONTS_LATIN = [
    ("fonts-src/caiyunhan-xingshu.ttf", "public/fonts/custom/cyh-en.woff2"),
]

ASCII = "".join(chr(c) for c in range(0x20, 0x7F))
CJK_PUNCT = "。、，；：？！“”‘’（）《》〈〉【】—…·～「」『』％‰℃—―•◦→←↑↓±×÷≈≠≤≥①②③④⑤"


def collect_chars() -> str:
    texts = []
    for pat in ("personal/site.ts", "personal/links.ts", "src/profiles/showcase/site.ts", "src/profiles/showcase/links.ts"):
        p = ROOT / pat
        if p.exists():
            texts.append(p.read_text(encoding="utf-8"))
    for md in list((ROOT / "personal/posts").rglob("*.md")) + list((ROOT / "src/profiles/showcase/posts").rglob("*.md")):
        head = md.read_text(encoding="utf-8")
        fm = re.match(r"^---\n(.*?)\n---", head, re.S)
        texts.append(fm.group(1) if fm else head[:500])
    chars = set(ASCII + CJK_PUNCT)
    for t in texts:
        chars.update(t)
    return "".join(sorted(chars))


def main() -> None:
    chars = collect_chars()
    print(f"문자 집합 {len(chars)}자")
    for src, dst, *latin in [*FONTS, *[(*t, True) for t in FONTS_LATIN]]:
        out = ROOT / dst
        out.parent.mkdir(parents=True, exist_ok=True)
        subset.main(
            [
                str(ROOT / src),
                f"--text={ASCII if latin else chars}",
                "--flavor=woff2",
                f"--output-file={out}",
                "--layout-features=*",
                "--no-hinting",
            ]
        )
        print(f"{Path(src).name} -> {dst} ({out.stat().st_size // 1024}KB)")


if __name__ == "__main__":
    sys.exit(main())
