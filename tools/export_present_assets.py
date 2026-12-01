# -*- coding: utf-8 -*-
"""docs/프로젝트_발표자료.pptx → present.html용 자산(assets/slides) 생성

- 슬라이드 이미지: PowerPoint(COM)로 1920x1080 PNG 내보내기 → ffmpeg로 JPG 변환
- 발표 노트·제목: python-pptx로 추출 → assets/slides/slides.js (window.SLIDES)
PPTX를 고친 뒤 이 스크립트를 다시 실행하면 온라인 발표 화면이 갱신됩니다.
필요: Windows + PowerPoint, ffmpeg, python-pptx   실행: python tools/export_present_assets.py
"""
import json
import os
import subprocess
import sys
import tempfile

from pptx import Presentation
from pptx.util import Pt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PPTX = os.path.join(ROOT, "docs", "프로젝트_발표자료.pptx")
OUT = os.path.join(ROOT, "assets", "slides")
os.makedirs(OUT, exist_ok=True)
tmp = os.path.join(tempfile.gettempdir(), "present_export")
os.makedirs(tmp, exist_ok=True)
for f in os.listdir(tmp):
    os.remove(os.path.join(tmp, f))

ps = (
    "$p=New-Object -ComObject PowerPoint.Application;"
    f"$d=$p.Presentations.Open('{PPTX}',1,0,0);"
    f"$d.Export('{tmp}','PNG',1920,1080);$d.Close();$p.Quit()"
)
subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)

prs = Presentation(PPTX)
slides = []
for i, s in enumerate(prs.slides, 1):
    png = os.path.join(tmp, f"슬라이드{i}.PNG")
    jpg = os.path.join(OUT, f"s{i:02d}.jpg")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", png, "-q:v", "3", jpg], check=True)
    best, size = "", 0
    for sh in s.shapes:
        if sh.has_text_frame and sh.text_frame.text.strip():
            for p in sh.text_frame.paragraphs:
                for r in p.runs:
                    if r.font.size and r.font.size > size and len(r.text.strip()) > 3:
                        best, size = r.text.strip(), r.font.size
    title = "movpick — 명당 자리가 비는 순간, 가장 먼저" if i == 1 else best
    notes = s.notes_slide.notes_text_frame.text.strip() if s.has_notes_slide else ""
    slides.append({"img": f"assets/slides/s{i:02d}.jpg", "title": title, "notes": notes})

with open(os.path.join(OUT, "slides.js"), "w", encoding="utf-8") as f:
    f.write("/* 자동 생성: tools/export_present_assets.py — 직접 수정하지 마세요 */\n")
    f.write("window.SLIDES = " + json.dumps(slides, ensure_ascii=False, indent=1) + ";\n")
print(f"{len(slides)} slides ->", OUT)
