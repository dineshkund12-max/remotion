"""Synthesize horror ambience: low drone + heartbeat + static bursts + riser + sting.
Pure Python (no numpy needed). Output: public/audio/ambience.wav (20s, 22050Hz mono).
"""
import math
import os
import random
import struct

SR = 22050
DUR = 20.0
N = int(SR * DUR)
random.seed(42)


def clamp(x, lo=-1.0, hi=1.0):
    return max(lo, min(hi, x))


BEAT_PERIOD = 60.0 / 72.0  # 72 bpm


def heartbeat_amp(t):
    if t < 3:
        return 0.25 + 0.1 * (t / 3)
    if t < 11:
        return 0.35 + 0.25 * ((t - 3) / 8)
    if t < 15:
        return 0.6 + 0.4 * ((t - 11) / 4)
    if t < 18:
        return 1.0
    return 0.5


def thump(dt, amp):
    if dt < 0 or dt > 0.3:
        return 0.0
    return amp * math.sin(2 * math.pi * 48 * dt) * math.exp(-dt * 16)


def heartbeat(t):
    phase = t % BEAT_PERIOD
    v = thump(phase, 1.0) + thump(phase - 0.16, 0.55)
    return v * heartbeat_amp(t) * 0.8


def drone(t):
    trem = 0.75 + 0.25 * math.sin(2 * math.pi * 0.07 * t)
    v = (
        0.5 * math.sin(2 * math.pi * 55 * t)
        + 0.3 * math.sin(2 * math.pi * 82.41 * t)
        + 0.22 * math.sin(2 * math.pi * 110 * t)
        + 0.12 * math.sin(2 * math.pi * 164.8 * t)
    )
    return v * trem * 0.16


BURSTS = [2.9, 6.9, 10.9, 14.9, 17.9]  # scene cuts (frames 87,207,327,447,537 @30fps)


def burst(t):
    for b in BURSTS:
        dt = t - b
        if 0 <= dt <= 0.16:
            env = (1 - dt / 0.16) ** 1.5
            return random.uniform(-1, 1) * env * 0.5
    return 0.0


def riser(t):
    if 13.5 <= t <= 15.0:
        p = (t - 13.5) / 1.5
        freq = 180 + 720 * p * p
        return math.sin(2 * math.pi * freq * t) * p * 0.22
    return 0.0


def sting(t):
    if 15.0 <= t <= 15.7:
        dt = t - 15.0
        env = math.exp(-dt * 6)
        v = (
            math.sin(2 * math.pi * 110 * t)
            + math.sin(2 * math.pi * 116.54 * t)
            + 0.7 * math.sin(2 * math.pi * 220 * t)
        )
        return v * env * 0.35
    return 0.0


def master_fade(t):
    if t > 19.0:
        return max(0.0, 1 - (t - 19.0))
    return 1.0


samples = []
for i in range(N):
    t = i / SR
    v = drone(t) + heartbeat(t) + burst(t) + riser(t) + sting(t)
    v *= master_fade(t) * 0.85
    samples.append(int(clamp(v) * 32767))

out = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "public", "audio", "ambience.wav"
)
with open(out, "wb") as f:
    f.write(b"RIFF")
    f.write(struct.pack("<I", 36 + N * 2))
    f.write(b"WAVEfmt ")
    f.write(struct.pack("<IHHIIHH", 16, 1, 1, SR, SR * 2, 2, 16))
    f.write(b"data")
    f.write(struct.pack("<I", N * 2))
    f.write(struct.pack("<%dh" % N, *samples))

print("wrote", out, os.path.getsize(out), "bytes")
