"""Render the Aumann Hall rhythm arrangements, keeping the lead for the player.

Use the GeneralUser GS SoundFont, FluidSynth and FFmpeg. The web build ships
the resulting stereo performances. It does not need these tools at runtime.
"""

import argparse
import json
import random
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import mido
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt

root = Path(__file__).resolve().parents[2] / "static" / "haven-cat"
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("font", type=Path)
cli.add_argument("only", nargs="*")
cli.add_argument("--game", type=Path, default=root)
cli.add_argument("--out", type=Path, default=root / "assets" / "audio")
args = cli.parse_args()
rate = 44100
scores = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import {scores} from './events/piano-scores.js';console.log(JSON.stringify(scores))",
        ],
        cwd=args.game,
    )
)
args.out.mkdir(exist_ok=True, parents=True)

# Per-song lineups. Bass, rhythm, second rhythm, sustaining voice, fills,
# hook double and the GS kit. Program numbers are zero-based.
bands = {
    "porch": (32, 4, 25, 16, 66, 11, 0),
    "taillights": (33, 5, 27, 48, 65, 10, 0),
    "pocket": (36, 7, 28, 17, 61, 4, 8),
    "downhill": (34, 27, 29, 18, 61, 26, 8),
    "undertow": (38, 4, 24, 89, 73, 10, 25),
    "orange": (39, 5, 28, 49, 61, 81, 25),
    "rooftop": (33, 24, 12, 48, 56, 11, 0),
    "vesper": (42, 45, 46, 48, 60, 8, 0),
    "powercut": (38, 87, 30, 90, 80, 82, 24),
    "flyover": (39, 4, 98, 89, 9, 92, 25),
    "lastcar": (38, 5, 27, 48, 62, 81, 24),
}
# Sixteenth positions in one bar. A strong backbeat carries a missed melody.
# The alternate kick and snare answers occur on the second bar of the phrase.
rhythms = {
    "porch": ((0, 6, 8), (0, 7, 10), (4, 12), 37, (0, 6, 10), (2, 7, 11, 14)),
    "taillights": ((0, 4, 8, 12), (0, 4, 8, 11, 12), (4, 12), 38, (0, 3, 6, 10), (2, 6, 7, 10, 14)),
    "pocket": ((0, 3, 6, 10), (0, 6, 7, 10, 14), (4, 12), 40, (0, 3, 6, 9, 14), (2, 5, 7, 10, 11, 15)),
    "downhill": (
        (0, 2, 7, 8, 10),
        (0, 2, 6, 8, 11, 14),
        (4, 12),
        38,
        (2, 6, 10, 14),
        (0, 2, 4, 6, 8, 10, 12, 14),
    ),
    "undertow": ((0, 6, 10), (0, 7, 9, 14), (4, 12), 39, (0, 6, 11), (3, 7, 10, 14)),
    "orange": ((0, 4, 8, 12), (0, 4, 8, 12), (4, 12), 39, (2, 6, 10, 14), (2, 5, 7, 10, 13, 15)),
    "rooftop": ((0, 6, 8, 14), (0, 6, 8, 11, 14), (4, 12), 37, (0, 3, 6, 10, 12), (2, 6, 9, 11, 14)),
    "vesper": ((0, 3, 8, 10), (0, 2, 7, 8, 11), (4, 12), 38, (0, 3, 6, 8, 11, 14), (2, 6, 10, 14)),
    "powercut": ((0, 6, 8, 14), (0, 3, 6, 10, 11), (4, 12), 40, (0, 6, 8, 14), (0, 2, 4, 7, 10, 12, 15)),
    "flyover": ((0, 10), (0, 7, 10), (4, 12), 38, (0, 6, 10), (2, 5, 7, 11, 14)),
    "lastcar": ((0, 4, 8, 12), (0, 4, 7, 8, 12, 14), (4, 12), 40, (0, 3, 6, 8, 11, 14), (2, 6, 10, 14)),
}


def mixdown(events, bpm, frames, name):
    midi = mido.MidiFile(ticks_per_beat=960)
    messages = mido.MidiTrack()
    midi.tracks.append(messages)
    messages.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm)))
    cursor = 0
    for t, msg in sorted(events, key=lambda e: (e[0], e[1].type == "note_on")):
        tick = round(max(t, 0) * 960)
        msg.time = tick - cursor
        cursor = tick
        messages.append(msg)
    with TemporaryDirectory() as tmp:
        src = Path(tmp) / (name + ".mid")
        dst = src.with_suffix(".wav")
        midi.save(src)
        subprocess.run(
            [
                "fluidsynth",
                "-niq",
                "-g",
                ".39",
                "-R",
                "1",
                "-C",
                "0",
                "-r",
                str(rate),
                "-o",
                "synth.reverb.room-size=0.41",
                "-o",
                "synth.reverb.level=0.27",
                "-F",
                str(dst),
                str(args.font.resolve()),
                str(src),
            ],
            check=True,
            stderr=subprocess.PIPE,
        )
        wave, sr = sf.read(dst, frames=frames, dtype="float32")
        assert sr == rate and np.max(np.abs(wave)) < 1
    return np.pad(wave, ((0, frames - len(wave)), (0, 0)))


def arrange(s):
    name = s["audio"]
    rnd = random.Random(name)
    pulse = 60 / s["bpm"]
    frames = round((s["beats"] * pulse + 1.4) * rate)
    band = s["band"]
    parts = {"kit": [], "bass": [], "keys": [], "room": [], "hook": []}
    layout = {0: "bass", 1: "keys", 2: "keys", 3: "room", 4: "hook", 5: "hook", 9: "kit"}
    kicks = []
    for ch, prog in zip(layout, bands[name]):
        events = parts[layout[ch]]
        events.append((0, mido.Message("program_change", channel=ch, program=prog)))
        for cc, val in [
            (7, [96, 93, 86, 84, 85, 74, 0, 0, 0, 102][ch]),
            (10, [64, 52, 86, 60, 76, 53, 0, 0, 0, 64][ch]),
            (91, [5, 28, 18, 50, 35, 30, 0, 0, 0, 12][ch]),
            (93, 0),
        ]:
            events.append((0, mido.Message("control_change", channel=ch, control=cc, value=val)))

    def n(t, ch, key, duration, v, loose=True):
        if loose:
            t += rnd.uniform(-0.006, 0.009) / pulse
        vel = max(1, min(126, round(v + rnd.uniform(-3, 3))))
        ev = parts[layout[ch]]
        ev.append((t, mido.Message("note_on", channel=ch, note=key, velocity=vel)))
        ev.append((t + duration, mido.Message("note_off", channel=ch, note=key, velocity=0)))

    def chord(t, ch, notes, d, v):
        for i, k in enumerate(notes):
            n(t + i * 0.008, ch, k, d, v)

    def hit(t, k, v):
        if k == 36:
            kicks.append(t)
        n(t, 9, k, 0.12 if k not in [46, 49, 51, 55] else 0.36, v, k not in [35, 36, 37, 38, 39, 40, 75])

    kick, alternate, snare, clap, comp, pick = rhythms[name]
    swing = {"porch": 0.038, "pocket": 0.026, "undertow": 0.042, "rooftop": 0.014, "flyover": 0.018}.get(
        name, 0
    )
    # A pitched pickup and four unambiguous stick accents introduce the bar.
    chord(0.03, 1, band[0]["colour"], 1.6, 57)
    for j in range(4):
        hit(j, 75, 112 if not j else 98)
        hit(j, 42, 86 if j % 2 == 0 else 68)
        if j in (1, 3):
            hit(j, 37 if clap != 37 else 39, 78)
    hit(3.5, 46, 64)
    n(3.52, 0, band[0]["bass"] + 7, 0.29, 69)
    for i, b in enumerate(band):
        t = 4 + i * 4
        root = b["bass"]
        tones = b["colour"]
        nxt = band[(i + 1) % len(band)]["bass"]
        motif = s["pitches"][i]
        section = b["section"]
        end = i == len(band) - 1
        lift = section in "CD" or (i >= len(band) - 8)
        half = section == "B" and name in ("orange", "powercut", "vesper", "lastcar")
        fill = i % 4 == 3 and not end
        turn = i % 8 == 7 and not end

        def when(p, start=t):
            return start + p / 4 + (swing if p % 2 else 0)

        # Separate verse, break and final refrain. Leave the pulse running
        # through fills, including the final bar when the keys hold a note.
        if end:
            for j in [0, 4, 8, 12]:
                hit(when(j), 42, 78 - 3 * j)
            hit(t, 36, 118)
            hit(t, 49, 87)
            n(t, 0, root, 3.31, 106)
            chord(t, 1, tones, 3.4, 85)
            chord(t, 3, tones, 3.33, 75)
            n(t + 0.04, 4, motif[0], 2.2, 81)
            continue
        if i % 8 == 0 or (lift and i % 4 == 0 and i > 0):
            hit(t, 49, 80 if i else 95)
        bass_drums = (0, 6, 11) if half else alternate if i % 2 else kick
        for j in bass_drums:
            hit(when(j), 36, (120 if j == 0 else 111 if j % 4 == 0 else 102))
        for j in (8,) if half else snare:
            hit(when(j), clap, 116)
            if name in ("downhill", "pocket", "taillights", "lastcar", "powercut"):
                hit(when(j) + 0.011, 54, 89 if name != "powercut" else 80)
            if name in ("taillights", "lastcar") and not lift:
                hit(when(j) + 0.014, 39, 89)
            if lift and clap not in (37, 39):
                hit(when(j) + 0.012, 39, 82)
            if clap == 39:
                hit(when(j) + 0.009, 38, 82)
        # Small ghost strokes live between the strong counts.
        if i % 2 and name in ("pocket", "flyover", "downhill", "powercut", "rooftop"):
            for j in [3, 7, 9] if i % 4 == 1 else [5, 11]:
                hit(when(j), 40, 47 if j % 3 else 60)
        for j in range(0, 16, 2):
            opened = j % 4 == 2 and (name in ("orange", "taillights", "lastcar") or j == 14 and not fill)
            hit(when(j), 46 if opened else 42, 70 if opened else 91 if j % 4 == 0 else 61)
            if name in ("undertow", "pocket", "rooftop", "flyover", "lastcar") and (j % 4 == 2 or lift):
                hit(when(j + 1), 42 if name == "flyover" else 70, 45 if j % 4 == 0 else 63)
        if name in ("porch", "rooftop", "pocket"):
            for j, v in [(2, 73), (7, 52), (10, 88), (14, 53)]:
                hit(when(j), 63 if j % 3 else 64, v)
        if fill:
            drum = (
                [(10, 45), (12, 38), (13, 47), (14, 45), (15, 43)] if turn else [(11, 38), (14, 38), (15, 40)]
            )
            if name in ("porch", "undertow", "rooftop"):
                drum = [(10, 62), (13, 63), (14, 64)]
            for j, key in drum:
                hit(when(j), key, 78 + j % 7 * 4)
        # Pickups land on the next bass note. The octave pops and held
        # notes belong to the specific groove rather than the keyboard chart.
        if name == "porch":
            line = [(0, 0), (6, 7), (8, 12), (12, 7)]
        elif name in ("taillights", "orange", "lastcar"):
            line = (
                [(0, 0), (2, 12), (6, 0), (7, 7), (8, 0), (10, 12), (14, 7)]
                if name != "orange"
                else [(0, 0), (2, 12), (5, 0), (6, 12), (8, 0), (10, 12), (13, 7), (14, 12)]
            )
        elif name == "pocket":
            line = [(0, 0), (3, 12), (6, 0), (7, 7), (10, 12), (11, 7), (14, 0)]
        elif name == "downhill":
            line = [(j, 0 if j < 10 else 7 if j == 10 else 12) for j in range(0, 16, 2)]
        elif name in ("flyover", "undertow"):
            line = [(0, 0), (6, 7), (10, 0), (14, 12)] if i % 2 == 0 else [(0, 0), (7, 12), (10, 0)]
        elif name == "rooftop":
            line = [(0, 0), (3, 7), (6, 12), (8, 0), (11, 7), (14, 0)]
        elif name == "vesper":
            line = [(0, 0), (3, 7), (6, 12), (8, 0), (11, 7), (14, 12)]
        else:
            line = [(0, 0), (3, 12), (6, 0), (8, 0), (10, 7), (14, 0)]
        if fill or i % 2 and not half:
            line = [p for p in line if p[0] < 14] + [(14, nxt - root + (1 if root >= nxt else -1))]
        if half:
            line = [(0, 0), (6, 12), (10, 0)]
        for j, (at, interval) in enumerate(line):
            length = (line[j + 1][0] if j + 1 < len(line) else 16) - at
            n(
                when(at),
                0,
                root + interval,
                length * (0.228 if name in ("flyover", "porch", "undertow") else 0.196),
                112 if at == 0 else 84 if length == 1 else 101,
            )
        # The two comping parts lock to opposite sides of the beat.
        for j in comp:
            if turn and j > 8:
                continue
            voicing = tones if j == 0 or j % 8 in (2, 6) else tones[1:]
            length = 0.193 if name in ("pocket", "downhill", "orange") else 0.36 if j else 0.86
            chord(when(j), 1, voicing, length, 86 if j % 4 == 0 else 75)
        for k, j in enumerate(pick):
            if turn and j >= 10:
                continue
            if name in ("downhill", "powercut"):
                chord(when(j), 2, [root + 12, root + 19], 0.4 if lift else 0.25, 78 if lift else 63)
            elif name in ("rooftop", "vesper", "flyover", "undertow"):
                n(when(j), 2, tones[(k + i) % 4] + 12, 0.44, 76)
            else:
                chord(when(j), 2, tones[1:], 0.14 if j % 2 else 0.21, 80 if j % 2 == 0 else 64)
        # Air on top of the band. Counterlines answer on the second bar.
        if i % 2 == 0 or lift or half:
            chord(t, 3, tones[1:], 3.63 if lift or half else 2.65, 65 if lift else 53)
        if i % 2 or i % 4 == 2:
            answer = [(9, 3), (11, 2), (12, 1), (14, 0)] if fill else [(10, 1), (12, 2), (15, 1)]
            if name == "porch":
                answer = [(10, 1), (12, 2), (14, 1)] if not fill else [(11, 2), (12, 1), (14, 0)]
            for j, m in answer:
                n(when(j), 4, motif[m], 0.33 if j in (11, 15) else 0.44, 84 if fill else 74)
    # Quiet octaves mark the outlines of the hook. The player supplies the
    # quick figures and the bright attack of every note on the piano.
    for note in s["keys"]:
        t = note["beat"]
        if t % 1 == 0 or (t % 1 == 0.5 and t % 4 > 2 and note["length"] >= 0.5):
            n(t, 5, note["pitch"] - 12, min(0.72, note["length"] * 0.84), 73 if t % 2 == 0 else 61)
    return parts, kicks, frames


def mix(s):
    name = s["audio"]
    parts, kicks, frames = arrange(s)
    pulse = 60 / s["bpm"]
    beat = round(rate * pulse * 4)
    # Leave room for the live part. Set gains relative to the body of
    # each performance, never the four stick clicks or a long final rest.
    targets = {"kit": -21, "bass": -18.35, "keys": -22.2, "room": -28.6, "hook": -26.5}
    if name in ("downhill", "pocket", "taillights", "lastcar", "powercut"):
        targets["kit"] = -18.55
        targets["keys"] = -23.1
    if name == "vesper":
        targets["bass"] = -20
    if name == "flyover":
        targets["kit"] = -19.8
    lowcuts = {"kit": 36, "bass": 34, "keys": 124, "room": 160, "hook": 160}
    total = np.zeros((frames, 2), np.float32)
    window = np.arange(int(rate * 0.17)) / rate
    duck = np.ones((frames, 1), np.float32)
    punch = np.zeros((frames, 1), np.float32)
    # Smooth side chain lets a kick read even through a sustained low note.
    for start in kicks:
        j = round(start * pulse * rate)
        duck[j : j + len(window), 0] -= 0.28 * np.exp(-window * 20)
        thud = np.sin(2 * np.pi * (52 * window + 2.15 * (1 - np.exp(-window * 74)))) * np.exp(-window * 23)
        weight = (
            0.226
            if name in ("lastcar", "powercut", "vesper", "downhill", "taillights", "pocket", "rooftop")
            else 0.162
        )
        punch[j : j + len(window), 0] += weight * thud
    for channel, events in parts.items():
        stem = mixdown(events, s["bpm"], frames, channel)
        stem = sosfilt(
            butter(2, lowcuts[channel], fs=rate, btype="highpass", output="sos"), stem, axis=0
        ).astype("f")
        if channel == "keys" and name in ("downhill", "powercut", "pocket"):
            stem = sosfilt(butter(1, 3100, fs=rate, btype="lowpass", output="sos"), stem, axis=0).astype("f")
        rms = stem[beat:-beat].std()
        assert rms > 1.0e-5, (name, channel)
        stem *= 10 ** (targets[channel] / 20) / rms
        if channel == "kit":
            total += 0.64 * np.tanh(stem * 1.85) + punch
        else:
            total += 0.47 * np.tanh(stem * 2.24) * duck
        del stem
    # Slow glue followed by a short look-ahead peak limiter. The old Night
    # Bus recording serves as the level reference when switching pages.
    total *= 10 ** (-13.7 / 20) / total[beat:-beat].std()
    total = np.tanh(total * 1.15)
    peak = maximum_filter1d(np.max(np.abs(total), axis=1), size=round(rate * 0.033))
    total /= np.maximum(1, uniform_filter1d(peak, size=round(rate * 0.014)) / 0.79)[:, None]
    total[-rate:] *= np.linspace(1, 0, rate)[:, None]
    path = args.out / (name + ".ogg")
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(rate),
            "-ac",
            "2",
            "-i",
            "pipe:",
            "-c:a",
            "libvorbis",
            "-q:a",
            "3.7",
            str(path),
        ],
        input=total.astype("<f4").tobytes(),
        check=True,
    )
    restored, sr = sf.read(path, dtype="float32")
    peak = np.max(np.abs(restored))
    print(
        f"{name:14s} {frames / rate:5.1f} s  {path.stat().st_size // 1024:4d} KiB  {20 * np.log10(restored.std()):.1f} dBFS rms  peak {peak:.3f}",
        flush=True,
    )
    assert sr == rate and abs(len(restored) - frames) < 6 and peak < 1.0


for song in scores:
    if not args.only or song["audio"] in args.only:
        mix(song)
