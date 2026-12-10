"""Twin sales reel: title cards + Ken Burns stills + voice + bed."""

from __future__ import annotations

import math
import subprocess
import wave
from pathlib import Path
from struct import pack

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
OUT = ROOT / "docs" / "demo"
PUBLIC = ROOT / "public"
FFMPEG = "ffmpeg"
FFPROBE = "ffprobe"

INK = (20, 18, 15)
PAPER = (243, 238, 228)
MUTE = (122, 115, 104)
WIN = (44, 110, 86)
RULE = (217, 208, 193)


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size)


SERIF = "georgia.ttf"
SERIF_B = "georgiab.ttf"
SANS = "segoeui.ttf"
SANS_L = "segoeuil.ttf"


def run(cmd: list[str]) -> None:
    print(" ".join(str(c) for c in cmd[:8]), "...")
    subprocess.run(cmd, check=True)


def duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            FFPROBE,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def card(path: Path, lines: list[tuple[str, str, int]], *, paper: bool = False) -> None:
    img = Image.new("RGB", (1920, 1080), PAPER if paper else INK)
    draw = ImageDraw.Draw(img)
    y = 390 if len(lines) <= 3 else 300
    for text, face, size in lines:
        f = font(face, size)
        color = INK if paper else PAPER
        if face in (SANS, SANS_L) and not paper:
            color = MUTE
        bbox = draw.textbbox((0, 0), text, font=f)
        w = bbox[2] - bbox[0]
        draw.text(((1920 - w) / 2, y), text, font=f, fill=color)
        y += int(size * 1.35)
    img.save(path, "PNG")


def write_cards() -> list[tuple[Path, float]]:
    OUT.mkdir(parents=True, exist_ok=True)
    specs: list[tuple[str, list[tuple[str, str, int]], bool]] = [
        (
            "card_open.png",
            [
                ("T W I N", SANS, 22),
                ("Did you beat", SERIF, 92),
                ("holding SOL?", SERIF, 92),
            ],
            False,
        ),
        (
            "card_number.png",
            [
                ("VS HOLDING SOL", SANS, 22),
                ("+$6,097", SERIF_B, 140),
                ("+270.7%  ·  30-day match", SANS, 28),
            ],
            False,
        ),
        (
            "card_end.png",
            [
                ("T W I N", SANS, 22),
                ("You versus the wallet", SERIF, 64),
                ("that only bought SOL.", SERIF, 64),
                ("twin-receipt.vercel.app", SANS, 28),
            ],
            False,
        ),
    ]
    paths: list[Path] = []
    for name, lines, paper in specs:
        dest = OUT / name
        card(dest, lines, paper=paper)
        paths.append(dest)
    return paths


def still_clip(src: Path, seconds: float, dest: Path, zoom_end: float) -> None:
    frames = max(int(seconds * 25), 25)
    vf = (
        "scale=2400:1350:force_original_aspect_ratio=decrease,"
        "pad=2400:1350:(ow-iw)/2:(oh-ih)/2:color=0x14120F,"
        f"zoompan=z='min(zoom+0.00028,{zoom_end})':"
        "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
        f"d={frames}:s=1920x1080:fps=25,"
        "format=yuv420p"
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
            f"{seconds:.2f}",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-an",
            str(dest),
        ]
    )


def card_clip(src: Path, seconds: float, dest: Path) -> None:
    run(
        [
            FFMPEG,
            "-y",
            "-loop",
            "1",
            "-i",
            str(src),
            "-vf",
            "fade=t=in:st=0:d=0.6,fade=t=out:st="
            + f"{max(seconds - 0.7, 0.2):.2f}"
            + ":d=0.6,format=yuv420p",
            "-t",
            f"{seconds:.2f}",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-an",
            str(dest),
        ]
    )


def write_bed(path: Path, seconds: float) -> None:
    rate = 44100
    n = int(rate * seconds)
    with wave.open(str(path), "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(rate)
        for i in range(n):
            t = i / rate
            env = min(1.0, t / 2.0) * min(1.0, (seconds - t) / 4.0)
            a = 0.045 * math.sin(2 * math.pi * 110 * t)
            b = 0.028 * math.sin(2 * math.pi * 164.81 * t)
            c = 0.018 * math.sin(2 * math.pi * 196 * t)
            d = 0.012 * math.sin(2 * math.pi * 0.12 * t)
            sample = int(max(-1, min(1, (a + b + c) * (0.85 + d) * env)) * 30000)
            w.writeframes(pack("<hh", sample, sample))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    voice = OUT / "voice.mp3"
    if not voice.exists():
        raise SystemExit("voice.mp3 missing — generate TTS first")

    voice_s = duration(voice)
    print("voice", voice_s)

    open_card, number_card, end_card = write_cards()

    weights = [12, 22, 38, 10, 28, 18]
    end_s = 10.0
    budget = max(voice_s - end_s, 20)
    scale = budget / sum(weights)
    durs = [w * scale for w in weights]
    sequence: list[tuple[Path, float, str]] = [
        (open_card, durs[0], "card"),
        (DOCS / "land.png", durs[1], "still"),
        (DOCS / "receipt.png", durs[2], "still"),
        (number_card, durs[3], "card"),
        (DOCS / "tokens.png", durs[4], "still"),
        (DOCS / "seal.png", durs[5], "still"),
        (end_card, end_s, "card"),
    ]
    print("timeline", [round(s, 1) for _, s, _ in sequence], "sum", round(sum(s for _, s, _ in sequence), 1))

    clips: list[Path] = []
    for i, (src, seconds, kind) in enumerate(sequence):
        dest = OUT / f"clip{i}.mp4"
        if kind == "card":
            card_clip(src, seconds, dest)
        else:
            still_clip(src, seconds, dest, 1.10 if i % 2 == 0 else 1.07)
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

    bed = OUT / "bed.wav"
    write_bed(bed, voice_s + 4)

    final = DOCS / "twin-demo.mp4"
    fade_out = max(voice_s - 3.5, 1)
    run(
        [
            FFMPEG,
            "-y",
            "-i",
            str(silent),
            "-i",
            str(voice),
            "-i",
            str(bed),
            "-filter_complex",
            f"[1:a]volume=1.05,afade=t=in:st=0:d=0.5,afade=t=out:st={fade_out:.2f}:d=3.2[v];"
            f"[2:a]volume=0.55,afade=t=in:st=0:d=1.8,afade=t=out:st={fade_out:.2f}:d=3.5[p];"
            "[v][p]amix=inputs=2:duration=first:dropout_transition=2[a]",
            "-map",
            "0:v",
            "-map",
            "[a]",
            "-c:v",
            "libx264",
            "-crf",
            "20",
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
    PUBLIC.mkdir(parents=True, exist_ok=True)
    public_copy = PUBLIC / "twin-demo.mp4"
    public_copy.write_bytes(final.read_bytes())
    print("wrote", final, "and", public_copy, "bytes", final.stat().st_size)


if __name__ == "__main__":
    main()
