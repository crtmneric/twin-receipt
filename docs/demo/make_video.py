"""Build Twin's 3-minute sales reel: Ken Burns stills + voice + pad."""

from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
OUT = DOCS / "demo"
FFMPEG = "ffmpeg"

STILLS = [
    (DOCS / "land.png", 28),
    (DOCS / "receipt.png", 52),
    (DOCS / "tokens.png", 42),
    (DOCS / "seal.png", 38),
]


def run(cmd: list[str]) -> None:
    print(" ".join(cmd[:6]), "...")
    subprocess.run(cmd, check=True)


def clip(src: Path, seconds: int, dest: Path, zoom_end: float) -> None:
    frames = seconds * 25
    vf = (
        f"scale=1920:1080:force_original_aspect_ratio=increase,"
        f"crop=1920:1080,"
        f"zoompan=z='min(zoom+0.00045,{zoom_end})':d={frames}:s=1920x1080:fps=25,"
        f"format=yuv420p"
    )
    run(
        [
            FFMPEG,
            "-y",
            "-loop",
            "1",
            "-i",
            str(src),
            "-vf",
            vf,
            "-t",
            str(seconds),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-an",
            str(dest),
        ]
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    voice = OUT / "voice.mp3"
    if not voice.exists():
        raise SystemExit("voice.mp3 missing — generate TTS first")

    clips: list[Path] = []
    for i, (still, seconds) in enumerate(STILLS):
        dest = OUT / f"clip{i}.mp4"
        clip(still, seconds, dest, 1.12 if i % 2 == 0 else 1.08)
        clips.append(dest)

    listing = OUT / "concat.txt"
    listing.write_text("".join(f"file '{c.as_posix()}'\n" for c in clips), encoding="utf-8")
    silent = OUT / "picture.mp4"
    run(
        [
            FFMPEG,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(listing),
            "-c",
            "copy",
            str(silent),
        ]
    )

    pad = OUT / "pad.wav"
    run(
        [
            FFMPEG,
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anoisesrc=color=pink:d=165:r=44100,lowpass=f=180,highpass=f=40,volume=0.035",
            str(pad),
        ]
    )

    final = DOCS / "twin-demo.mp4"
    run(
        [
            FFMPEG,
            "-y",
            "-i",
            str(silent),
            "-i",
            str(voice),
            "-i",
            str(pad),
            "-filter_complex",
            "[1:a]volume=1.0,afade=t=in:st=0:d=0.6,afade=t=out:st=155:d=4[v];"
            "[2:a]afade=t=in:st=0:d=2,afade=t=out:st=155:d=6[p];"
            "[v][p]amix=inputs=2:duration=first:dropout_transition=3[a]",
            "-map",
            "0:v",
            "-map",
            "[a]",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(final),
        ]
    )
    print("wrote", final)


if __name__ == "__main__":
    main()
