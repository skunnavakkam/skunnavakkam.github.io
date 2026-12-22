"""Render the ten original minus-one arrangements, wheel, and treadle voices.

Run manually, with FFmpeg, FluidSynth, GeneralUser GS 2, Python (mido, numpy, scipy
and soundfile) and Node. Browser playback uses the Oggs only. No SoundFont
is copied into the site. Relative paths below are resolved from this file.
"""

import argparse
import json
import math
import os
import random
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import mido
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

game = Path(__file__).resolve().parents[2] / "static" / "haven-cat"
bank = game / "assets" / "audio"
sr = 44100
songs = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import {songs,chart} from './chorus-music.js';"
            "console.log(JSON.stringify(songs.map((s,i)=>chart(i))))",
        ],
        cwd=game,
    )
)
wheel_tune = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import {wheelTune} from './chorus-music.js';console.log(JSON.stringify(wheelTune))",
        ],
        cwd=game,
    )
)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("soundfont", type=Path)
parser.add_argument("tracks", nargs="*")
args = parser.parse_args()
font = args.soundfont.resolve()

# Three instruments per pitch. Each coloured bar strikes a small wooden
# attack, then either a ringing or sustained body and a softer lower voice.
# Rows and offsets correspond to the existing record stops in chorus-audio.js.
stops = {
    "rose": [(11, 0, 94), (0, 0, 76), (4, -12, 53)],
    "reed": [(71, 0, 88), (45, 0, 67), (24, 0, 65)],
    "cup": [(2, 0, 89), (12, 0, 79), (56, -12, 48)],
    "glass": [(46, 0, 90), (10, 0, 74), (4, -12, 72)],
    "heel": [(34, -24, 87), (27, -12, 84), (5, 0, 68)],
    "bow": [(40, 0, 84), (73, 0, 65), (0, 0, 70)],
    "chrome": [(27, 0, 97), (81, -12, 53), (1, 0, 77)],
}


def render(events, bpm, seconds, name, verb=True):
    file = mido.MidiFile(ticks_per_beat=960)
    track = mido.MidiTrack()
    file.tracks.append(track)
    track.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm)))
    cursor = 0
    for when, msg in sorted(events, key=lambda x: (x[0], x[1].type == "note_on")):
        step = round(when * 960)
        msg.time = step - cursor
        cursor = step
        track.append(msg)
    with TemporaryDirectory() as tmp:
        mid = Path(tmp) / (name + ".mid")
        wav = mid.with_suffix(".wav")
        file.save(mid)
        subprocess.run(
            [
                "fluidsynth",
                "-niq",
                "-g",
                "0.57",
                "-R",
                str(int(verb)),
                "-C",
                "0",
                "-r",
                str(sr),
                "-F",
                str(wav),
                str(font),
                str(mid),
            ],
            check=True,
        )
        a, rate = sf.read(wav)
        assert rate == sr
    assert len(a) >= round(sr * seconds)
    hi = butter(2, 36, btype="high", fs=sr, output="sos")
    return sosfilt(hi, a[: round(sr * seconds)], axis=0)


def register(events, ch, patch, level, pan, reverb=35):
    events.append((0, mido.Message("program_change", channel=ch, program=patch)))
    for control, value in ((7, level), (10, pan), (91, reverb), (93, 0)):
        events.append((0, mido.Message("control_change", channel=ch, control=control, value=value)))


def strike(events, t, ch, pitch, d, v):
    events.append((t, mido.Message("note_on", channel=ch, note=pitch, velocity=max(1, min(round(v), 126)))))
    events.append((t + d, mido.Message("note_off", channel=ch, note=pitch, velocity=0)))


def saved(a, name, quality=0.45):
    path = bank / (name + ".ogg")
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(sr),
            "-ac",
            str(1 if a.ndim == 1 else 2),
            "-i",
            "pipe:",
            "-c:a",
            "libvorbis",
            "-q:a",
            str(quality * 6.3),
            str(path),
        ],
        input=a.astype("<f4").tobytes(),
        check=True,
    )
    b, rate = sf.read(path)
    assert rate == sr and abs(len(a) - len(b)) < 4
    print(
        f"{name:18} {len(b) / sr:5.1f}s {path.stat().st_size // 1024:4} KiB  rms {20 * math.log10(b.std()):5.1f}  peak {np.max(np.abs(b)):4.2f}",
        flush=True,
    )
    assert np.max(np.abs(b)) < 1


def voice_bank():
    parts = []
    for key, stop in stops.items():
        events = []
        for ch, (patch, transpose, strength) in enumerate(stop):
            register(events, ch, patch, 99, 64, 28)
            for u, note in enumerate((60, 63, 66, 69, 72)):
                strike(events, u * 3 + 0.1, ch, note + transpose, 2.17 if key == "bow" else 0.48, strength)
        a = render(events, 60, 15, "stop", True).mean(axis=1)
        for u in range(5):
            base = (3 * u) * sr
            # Align to the first attack, including a little lead-in before
            # the transient. Release tails fade away before the next sample.
            zone = a[base : base + 3 * sr]
            onset = round(0.095 * sr)
            width = round(2.6 * sr)
            s = zone[onset : onset + width].copy()
            s[: round(0.005 * sr)] *= np.linspace(0, 1, round(0.005 * sr))
            s[-round(0.35 * sr) :] *= np.linspace(1, 0, round(0.35 * sr))
            target = 0.171 if key in ["cup", "glass", "rose"] else 0.141
            s *= target / s[round(0.021 * sr) : round(0.27 * sr)].std()
            s = 0.915 * np.tanh(s / 0.915)
            parts.append(s)
    saved(np.concatenate(parts), "chorus-keys", 0.55)


def arrange(index, piece):
    s = piece["song"]
    events = []
    rng = random.Random(2401 + index)
    rand = rng.uniform
    # Bass, piano/Rhodes, plucked rhythm hand, upper line, answering
    # soloist, section colour. Never double the live melody.
    setup = [
        [32, 4, 24, 48, 73, 45],
        [32, 0, 25, 41, 72, 45],
        [32, 0, 26, 66, 56, 57],
        [33, 4, 24, 89, 74, 46],
        [33, 5, 28, 62, 65, 61],
        [32, 21, 25, 110, 72, 45],
        [42, 0, 46, 48, 71, 44],
        [33, 2, 26, 48, 56, 62],
        [32, 0, 24, 48, 73, 21],
        [33, 4, 27, 89, 65, 12],
    ][index]
    for ch, (patch, vol, pan, reverb) in enumerate(
        zip(setup, [104, 92, 84, 62, 75, 60], [63, 82, 39, 76, 46, 86], [8, 32, 21, 52, 37, 31])
    ):
        register(events, ch, patch, vol, pan, reverb)
    register(events, 9, 0, 90, 62, 11)

    def n(t, ch, k, d=0.25, v=80):
        strike(events, t, ch, k, d, v)

    def chord(t, ch, notes, d, v, spread=0.008):
        for j, k in enumerate(notes):
            n(t + j * spread, ch, k, d, v + rand(-4, 5))

    def drum(t, k, v, d=0.11):
        n(t, 9, k, d, v + rand(-3, 3))

    if index == 8:
        register(events, 6, 53, 79, 52, 44)

    # One quiet wash, four stick cues. The band enters on five.
    bars = s["bars"]
    chord(0, 1, bars[0]["hand"], 2.8, 56, 0.032)
    for j in range(4):
        drum(j, 37, 80 if j != 3 else 95)
        if j > 0:
            drum(j, 42, 53)
    n(3.5, 0, bars[0]["bass"] + 7, 0.38, 69)
    for call in [] if index == 8 else piece["calls"]:
        n(call["time"] * s["bpm"] / 60, 4, call["pitch"] + 12, 0.335, 76)
    h = s["beats"]
    for i, b in enumerate(bars):
        t = b["beat"]
        root = b["bass"]
        fifth = root + 7
        hand = b["hand"]
        keys = b["keys"]
        after = bars[(i + 1) % len(bars)]
        target = after["bass"]
        turn = target - 1 if root <= target else target + 1
        section = i // s["fold"]
        bar = i % s["fold"]
        start = bar == 0
        last = bar == s["fold"] - 1
        drive = section in [1, 3]
        final = i == len(bars) - 1

        def bass(*events):
            for j, (u, k, d) in enumerate(events):
                n(t + u, 0, k, d, (92 if j == 0 else 82) + rand(-3, 4))

        def comp(*events):
            for u, d, v in events:
                chord(t + u + rand(0.004, 0.023), 1, hand, d, v)

        def picking(*events):
            for j, (u, k) in enumerate(events):
                n(t + u + rand(0.003, 0.019), 2, hand[k], 0.32, (72 if j % 2 else 65) + rand(-6, 6))

        def kit(kicks, snares, swing=0.5, break_at=100, snare=38):
            for u in kicks:
                drum(t + u, 36, 99 if not u else 86)
            for u in snares:
                drum(t + u + 0.014, snare, 89 if snare == 38 else 81)
            for j in range(math.ceil(h)):
                for r in [0, swing]:
                    if j + r >= min(h, break_at):
                        continue
                    k = 46 if j + r == h - 1 + swing and i % 2 and drive else 42
                    drum(t + j + r, k, 46 if r == 0 else 58)

        if index == 0:  # Bossa on the deck, fingerpicked nylon and brushes
            bass((0, root, 1.27), (1.5, fifth, 0.41), (2, root, 1.15), (3.5, turn, 0.37))
            comp((0, 0.41, 69), (1.5, 0.8, 66), (3, 0.36, 62)) if i % 2 == 0 else comp(
                (0.5, 0.8, 69), (2, 0.42, 75), (3.5, 0.34, 59)
            )
            picking((0, 0), (0.5, 2), (1.5, 3), (2, 1), (2.5, 2), (3.5, 0))
            kit([0, 1.5, 2, 3.5], [1, 2.5] if i % 2 == 0 else [0.5, 2, 3], snare=37)
            for u in [0.75, 2.75]:
                drum(t + u, 64, 48)
        elif index == 1:  # Umbrellas in three
            bass((0, root, 0.98), (1.97, fifth, 0.68))
            comp((1, 0.38, 68), (2, 0.335, 61)) if i % 2 == 0 else comp((1, 0.82, 66), (2.5, 0.29, 53))
            picking((0, 0), (0.5, 2), (1, 1), (1.5, 3), (2, 1), (2.5, 2))
            if i % 2 == 0:
                drum(t, 36, 74)
            for u in [1, 2]:
                drum(t + u, 42, 55)
            if drive:
                drum(t + 2.52, 37, 64)
            if start:
                n(t, 5, keys[2], 0.38, 74)
        elif index == 2:  # Walking bass in a triplet pocket
            bass((0, root, 0.92), (1, hand[0] - 12, 0.87), (2, fifth, 0.91), (3, turn, 0.85))
            if i % 2:
                comp((0.606, 0.65, 73), (2, 0.46, 80), (3.606, 0.33, 64))
            else:
                comp((0, 0.53, 69), (1.606, 0.31, 75), (2.606, 0.41, 69))
            for u in range(4):
                chord(t + u + 0.012, 2, hand[1:], 0.23, 55)
            kit([0, 2.606] if drive else [0], [1, 3], 0.606, snare=38 if drive else 37)
            for u in [0, 1, 1.606, 2, 3, 3.606]:
                drum(t + u, 51, 53)
        elif index == 3:  # Three plus two on the edge of the fountain
            bass((0, root, 1.32), (1.5, root + 12, 0.46), (2, fifth, 0.68), (3, root, 1.29), (4.5, turn, 0.36))
            comp((0, 0.83, 76), (1.5, 0.52, 63), (3, 1.21, 74))
            picking((0, 1), (0.5, 3), (1, 2), (1.5, 0), (2.5, 2), (3, 1), (3.5, 3), (4.5, 2))
            kit([0, 2.5, 3], [1.5, 4], snare=37)
            for u, k in [(0, 64), (1, 63), (2.5, 62), (3, 64), (4.5, 63)]:
                drum(t + u, k, 56 if u in [0, 3] else 43)
        elif index == 4:  # The gap between kick and snare is where the boots go
            bass(
                (0, root, 0.44),
                (0.75, root + 12, 0.18),
                (1.5, fifth, 0.31),
                (2.5, root + 12, 0.35),
                (3.5, turn, 0.36),
            )
            comp((0.5, 0.26, 77), (1.75, 0.21, 69), (2.25, 0.31, 77), (3.5, 0.26, 67))
            for u in [0.25, 1, 1.5, 2, 2.75, 3.5]:
                chord(t + u + 0.01, 2, hand[1:], 0.12, 68 if u % 1 else 77, 0.005)
            kit([0, 1.5, 2.5, 3.75] if i % 2 else [0, 0.75, 2, 2.5], [1, 3])
            for u in [1, 3]:
                drum(t + u + 0.018, 39, 63)
            if drive and i % 2 == 0:
                chord(t + 3, 5, hand[1:], 0.25, 53)
        elif index == 5:  # Two dotted quarters, a heel and a toe
            bass((0, root, 0.51), (1, fifth, 0.53))
            comp((1 / 3, 0.43, 63), (1 + 1 / 3, 0.44, 66))
            picking((0, 0), (1 / 3, 2), (2 / 3, 3), (1, 1), (1 + 1 / 3, 2), (1 + 2 / 3, 3))
            drum(t, 36, 94)
            drum(t + 1.01, 37 if section == 0 else 38, 78)
            for u in range(6):
                drum(t + u / 3, 54 if u % 3 == 0 else 42, 54 if u % 3 == 0 else 44)
        elif index == 6:  # Room tone, bowed bass and a piano left a little behind
            bass((0, root + 12, 2.62))
            n(t, 1, root + 12, 0.997, 67)
            for u, k in [(0.5, 0), (1, 1), (1.5, 2), (2, 3), (2.5, 1)]:
                n(t + u + rand(0.01, 0.032), 1, hand[k], 0.81, 58 + rand(-3, 5))
            if i % 2:
                chord(t, 2, [k + 12 for k in hand[1:]], 1.53, 55, 0.184)
            if start or last:
                drum(t, 37, 50)
        elif index == 7:  # A train leaving the platform. The offbeat keeps moving.
            bass(
                (0, root, 0.73),
                (1, root + 12, 0.39),
                (1.5, fifth, 0.43),
                (2, root, 0.44),
                (2.75, root + 12, 0.21),
                (3.5, turn, 0.45),
            )
            comp((0, 0.39, 77), (1.5, 0.27, 68), (2, 0.41, 76), (3.5, 0.29, 67))
            for j in range(8):
                n(t + j / 2 + 0.009, 2, hand[(0, 2, 1, 3, 0, 1, 3, 2)[j]], 0.274, 76 if j % 2 else 66)
            kit([0, 1.5, 2, 3.5] if section != 2 else [0, 2.5], [1, 3])
            if i % 4 == 3:
                chord(t + 3.5, 5, hand[1:], 0.28, 58)
        elif index == 8:  # Bring the band back in, leaving the bridge clear for the player
            bass((0, root, 1.25), (1.5, fifth, 0.39), (2, root, 0.94), (3.5, turn, 0.37))
            if section == 2:
                comp((0, 1.5, 64), (2.5, 0.44, 54))
                for j in range(4):
                    drum(t + j, 37, 68)
            else:
                comp((0, 0.78, 70), (1.5, 0.32, 65), (2, 0.51, 64), (3.5, 0.35, 67))
                picking((0, 0), (0.5, 2), (1.5, 3), (2, 1), (2.5, 2), (3.5, 0))
                kit([0, 1.5, 2, 3.5], [1, 3], snare=37 if section == 0 else 38)
                if drive:
                    chord(t + 0.5, 5, hand[1:], 1.26, 58)
            # In the last turn Ozzie finds a low voice, half a beat late.
            if section == 3:
                line = [(0, 2, 1), (1, 3, 2), (0, 1, 2), (3, 1, 0), (0, 3, 2), (0, 2, 1), (1, 3, 0), (0, 2, 1)][
                    bar
                ]
                for j, k in enumerate(line):
                    n(t + 0.5 + j, 6, keys[k] - 12, 0.937 if j < 2 else 1.387, 63 + 2 * bar)
        else:  # Seven eighths, grouped two, two, three
            bass((0, root, 0.71), (1, fifth, 0.73), (2, root + 12, 0.62), (3, turn, 0.29))
            comp((0, 0.39, 71), (1.5, 0.31, 62), (2, 0.81, 76))
            picking((0, 1), (0.5, 2), (1, 1), (1.5, 3), (2.5, 1), (3, 2))
            kit([0, 1, 2], [0.5, 2.5])
        # A countermelody on alternating phrases. Guests and the personal
        # answer always play over a pocket left empty by the band.
        if section in [1, 3] and index in [0, 1, 6, 7, 8] and not final:
            chord(t, 3, hand[1:], h - 0.28, 53 if section == 1 else 62, 0.022)
        if index == 6 and section == 2:
            n(t, 4, keys[1], 2.29, 61)
        if last and not final:
            step = h - 0.75
            for j, k in enumerate([37, 38, 37]):
                drum(t + step + j * 0.25, k, 57 + j * 9 if index not in [1, 6] else 36)
        if start and section and index not in [1, 6, 8]:
            drum(t, 49, 57)
        if not last and i % 4 == 3 and index in [0, 2, 3, 4, 7]:
            for u, k in [(0.75, 2), (0.44, 1)]:
                n(t + h - u, 4, keys[k], 0.21, 57)
    end = s["end"]
    home = bars[0]
    chord(end, 1, home["hand"], 1.46, 76, 0.018)
    n(end, 0, home["bass"], 1.26, 94)
    n(end, 2, home["keys"][0], 1.2, 71)
    if index not in [1, 6]:
        drum(end, 36, 91)
        drum(end, 49, 63)
    a = render(events, s["bpm"], s["duration"], s["id"])
    tail = round(sr * 1.22)
    a[-tail:] *= np.cos(np.linspace(0, math.pi / 2, tail))[:, None] ** 2
    target = 0.124 if index not in [6, 1] else 0.112
    a *= target / a.std()
    a = 0.87 * np.tanh(a / 0.87)
    saved(a, s["id"])


def wheel(s):
    # Keep the middle of three passes. The release tails at both ends
    # belong to the same preceding phrase, with no fade through silence.
    events = []
    register(events, 0, 32, 102, 64, 16)
    register(events, 1, 4, 89, 79, 30)
    register(events, 2, 24, 85, 39, 21)
    register(events, 3, 45, 73, 78, 39)
    register(events, 9, 0, 83, 63, 10)
    for cycle in range(3):
        for i, b in enumerate(s["bars"]):
            t = 32 * cycle + b["beat"]
            root = b["bass"]
            hand = b["hand"]
            target = s["bars"][(i + 1) % 8]["bass"]
            for u, n, d in [
                (0, root, 1.31),
                (1.5, root + 7, 0.338),
                (2, root + 12, 0.736),
                (3.5, target - 1, 0.426),
            ]:
                strike(events, t + u, 0, n, d, 90 if u == 0 else 79)
            for u, d in [(0.005, 1.141), (1.523, 0.369), (2.49, 0.933)]:
                for j, k in enumerate(hand):
                    strike(events, t + u + j * 0.007, 1, k, d, 69 if not j else 63)
            for j, (u, k) in enumerate([(0.007, 0), (0.514, 2), (1.008, 1), (2, 2), (3.01, 1), (3.512, 3)]):
                strike(events, t + u, 2, hand[k], 0.394, 65 if j % 2 else 72)
            if i in (1, 3, 5, 7):
                strike(events, t + 3, 3, hand[2] + 12, 0.35, 59)
                strike(events, t + 3.49, 3, hand[3] + 12, 0.35, 63)
            for u in [0, 2, 2.5]:
                strike(events, t + u, 9, 36, 0.131, 76 if u == 0 else 69)
            for u in [1.018, 3.019]:
                strike(events, t + u, 9, 37, 0.123, 83)
            for j in range(8):
                strike(events, t + j * 0.5 + 0.004 * (j % 2), 9, 42, 0.113, 54 if j % 2 else 39)
    duration = s["duration"]
    a = render(events, s["bpm"], duration * 3, "wheel")
    n = round(duration * sr)
    blend = round(0.33 * sr)
    middle = a[n : n * 2].copy()
    u = np.linspace(0, 1, blend)[:, None]
    middle[-blend:] = middle[-blend:] * (1 - u) + a[n - blend : n] * u
    middle *= 0.109 / middle.std()
    middle = 0.835 * np.tanh(middle / 0.835)
    saved(middle, s["id"], 0.55)


if __name__ == "__main__":
    os.environ["OMP_NUM_THREADS"] = "1"
    if not args.tracks or "keys" in args.tracks:
        voice_bank()
    if not args.tracks or "wheel" in args.tracks:
        wheel(wheel_tune)
    for i, piece in enumerate(songs):
        if not args.tracks or piece["song"]["id"][7:] in args.tracks:
            arrange(i, piece)
