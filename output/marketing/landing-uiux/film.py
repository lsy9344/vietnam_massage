#!/usr/bin/env python3
"""../cold-film의 완성본을 페이지에 쓸 크기로 옮기고, 끝 화면의 버튼 말만 페이지 버튼과 같게 다시 그린다.

  ~/.local/share/cinetic/.venv/bin/python film.py vi
  ~/.local/share/cinetic/.venv/bin/python film.py ko     → media/film-<언어>.mp4 (한 언어에 약 30초)

영상 원본은 "메시지로 데모 보기"라고 말하지만, 페이지에서는 그 자리를 누르면 바로 체험판이 열린다.
상호를 정해 site.config.json에 넣으면 끝 화면에도 들어간다.
"""
import importlib.util
import json
import subprocess as sp
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # 원본 폴더에 캐시를 남기지 않는다
HERE = Path(__file__).resolve().parent
COLD = HERE.parent / "cold-film"
lang = sys.argv[1]

spec = importlib.util.spec_from_file_location("cold_film", COLD / "film.py")
cold = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cold)

config = json.loads((HERE / "site.config.json").read_text("utf8"))
cold.TEXT[lang]["cta"] = sp.check_output(
    ["node", "--input-type=module", "-e", f'import t from "./src/copy.{lang}.mjs"; process.stdout.write(t.tryNow)'], cwd=HERE, text=True)
if not config["brandIsWorkingTitle"]:
    cold.BRAND = config["brand"]

film = cold.Film(lang)
first = film.FINAL - 3  # 끝 화면의 글자가 처음 나타나는 프레임. 앞쪽은 원본 그대로 쓴다.
frame = lambda i: cold.st.expose(film.scene, i, cold.FPS, film.samples)

if len(sys.argv) > 2:  # python film.py vi still.png : 마지막 프레임만 확인
    import cv2
    cv2.imwrite(sys.argv[2], frame(cold.END - 1)[..., ::-1])
    sys.exit()

size = "scale=720:1280:flags=lanczos"
encoder = sp.Popen([
    "ffmpeg", "-v", "error", "-y", "-i", str(COLD / f"cold-film-{lang}.mp4"),
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{cold.W}x{cold.H}", "-r", str(cold.FPS), "-i", "-",
    "-filter_complex", f"[0:v]trim=end_frame={first},{size},setsar=1[a];[1:v]{size}:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[b];[a][b]concat=n=2:v=1[v]",
    "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-preset", "slow", "-crf", "25.5", "-profile:v", "high", "-level", "4.0", "-threads", "6", "-pix_fmt", "yuv420p",
    "-g", "120", "-keyint_min", "30", "-x264-params", "deblock=-1,-1:psy-rd=0.5,0.0:aq-mode=3",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-c:a", "aac", "-b:a", "96k", "-ac", "2", "-movflags", "+faststart", str(HERE / "media" / f"film-{lang}.mp4")], stdin=sp.PIPE)
for i in range(first, cold.END):
    encoder.stdin.write(frame(i).tobytes())
encoder.stdin.close()
sys.exit(encoder.wait())
