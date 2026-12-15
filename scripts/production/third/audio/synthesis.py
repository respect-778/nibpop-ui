"""Oscillators, voices and mix utilities for the original audio collection."""

import math

import numpy as np


RATE = 48000


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float64) / RATE


def blank(seconds):
    return np.zeros((round(seconds * RATE), 2), dtype=np.float64)


def sine(cycles):
    return np.sin(math.tau * cycles)


def pitch(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def rise(x):
    return np.sin(np.pi / 2 * np.clip(x, 0, 1)) ** 2


def edge(t, attack, release):
    return rise(t / attack) * rise((t[-1] - t) / release)


def band(t, rng, low, high):
    f = np.fft.rfftfreq(len(t), 1 / RATE)
    shape = (1 + (f / high) ** 6) ** -.5
    shape *= (1 + (low / np.maximum(f, 1)) ** 6) ** -.5
    signal = np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t))) * shape, n=len(t))
    return signal / max(signal.std(), 1e-9)


def phase_from_frequency(frequency):
    return np.cumsum(frequency) / RATE


def stereo(signal, pan):
    angle = (1 + np.asarray(pan)) * np.pi / 4
    return np.column_stack((signal * np.cos(angle), signal * np.sin(angle)))


def place(bus, at, sound, level=1, pan=0, loop=False):
    start = round(at * RATE)
    sound = level * (stereo(sound, pan) if sound.ndim == 1 else sound)
    if loop:
        start %= len(bus)
    stop = min(start + len(sound), len(bus))
    bus[start:stop] += sound[:stop - start]
    if loop:
        bus[:len(sound) - stop + start] += sound[stop - start:]


def oscillator(t, partials, fundamental):
    result = np.zeros_like(t)
    for harmonic, amplitude, decay in partials:
        result += amplitude * sine(fundamental * harmonic * t + .081 * harmonic) * np.exp(-t / decay)
    return result


def instrument(kind, midi, length, rng):
    t = clock(length)
    f = pitch(midi)
    if kind == 'bow':
        drift = .013 * sine(t * .47) + .009 * sine(t * 4.3 + .2)
        phase = f * t + drift
        body = .64 * sine(phase) + .24 * sine(f * .998 * t + .13)
        body += .15 * sine(2 * phase + .09) + (.10 + .055 * sine(.79 * t)) * sine(3 * phase + .22)
        body += .024 * band(t, rng, 215, 1390)
        return body * (.88 + .12 * sine(t * .33 + .19)) * edge(t, min(.53, length / 4), min(.88, length / 3))
    if kind == 'vibes':
        body = oscillator(t, ((1, .8, 1.7), (3.993, .139, .18), (8.03, .043, .066)), f)
        strike = .024 * band(t, rng, 440, 3800) * np.exp(-t / .018)
        return (body + strike) * (.94 + .06 * sine(t * 4.1)) * edge(t, .014, min(.29, length / 3))
    if kind == 'nylon':
        body = oscillator(t, ((1, .67, .68), (2.002, .35, .53), (3.01, .14, .23), (4.03, .07, .13), (5.044, .072, .073)), f)
        pick = .044 * band(t, rng, 360, 3500) * np.exp(-t / .019)
        return (body + pick) * edge(t, .0075, min(.22, length / 3))
    if kind == 'pizz':
        body = oscillator(t, ((1, .64, .31), (2.013, .29, .24), (3.00, .17, .12), (4.01, .115, .052), (5.07, .058, .034)), f)
        finger = .093 * band(t, rng, 560, 2100) * np.exp(-t / .018)
        pluck = body + finger + .084 * sine(f * .997 * t + .21) * np.exp(-t / .29)
        return pluck * edge(t, .0046, min(.12, length / 3))
    if kind == 'wood':
        body = oscillator(t, ((1, .79, .36), (3.94, .158, .096), (8.99, .075, .044)), f)
        knock = .056 * band(t, rng, 780, 4190) * np.exp(-t / .022)
        return (body + knock) * edge(t, .004, min(.11, length / 3))
    if kind == 'tine':
        phase = f * t + .006 * sine(t * 8.5)
        shift = .72 * np.exp(-t / .094) * sine(2.01 * phase)
        body = .70 * np.sin(math.tau * phase + shift) + .26 * sine(2 * phase + .23) * np.exp(-t / .11)
        body += .09 * sine(3 * phase + .13) * np.exp(-t / .06)
        return body * np.exp(-t / .31) * edge(t, .007, min(.078, length / 3))
    if kind == 'cimb':
        body = oscillator(t, ((1, .51, .75), (1.006, .21, .58), (2.013, .24, .39), (3.029, .18, .18),
                              (4.10, .12, .13), (6.28, .07, .054)), f)
        hammer = .057 * band(t, rng, 550, 4100) * np.exp(-t / .015)
        return (body + hammer) * edge(t, .007, min(.21, length / 3))
    if kind == 'chip':
        phase = t * f + .018 * sine(t * 6.1) * rise((t - .064) / .19)
        width = .32 + .081 * sine(t * 3.6 + .14)
        pulse = np.zeros_like(t)
        for k in range(1, 6):
            pulse += 1.2 * np.sin(np.pi * k * width) / k ** 1.63 * sine(k * phase + .17 * k)
        return pulse * np.exp(-t / .39) * edge(t, .007, min(.12, length / 3))
    if kind == 'soft_chord':
        phase = f * t + .016 * sine(t * 2.6)
        body = .72 * sine(phase) + .15 * sine(2.004 * phase + .16) + .09 * sine(3.001 * phase)
        body += .11 * sine(f * 1.0023 * t + .35)
        return body * np.exp(-t / .83) * edge(t, min(.086, length / 4), min(.16, length / 3))
    phase = f * t - .09 * (1 - np.exp(-t / .025))
    if kind == 'electric_bass':
        body = .74 * sine(phase) + .22 * sine(phase * 2 + .13)
        body += .18 * sine(phase * 3 + .17) * np.exp(-t / .18) + .08 * sine(phase * 4 + .24) * np.exp(-t / .066)
        return body * np.exp(-t / .53) * edge(t, .008, min(.089, length / 3))
    body = .81 * sine(phase) + .18 * sine(f * t * 2 + .24)
    return body * np.exp(-t / .87) * edge(t, .016, min(.16, length / 3))


def percussion(kind, rng):
    if kind in ('kick', 'soft_kick'):
        t = clock(.40)
        base = 54 if kind == 'kick' else 49
        phase = base * t + 3.8 * (1 - np.exp(-t / .027))
        snap = .088 * band(t, rng, 290, 1930) * np.exp(-t / .014)
        return (sine(phase) * np.exp(-t / .105) + snap) * edge(t, .004, .085)
    if kind == 'clap':
        t = clock(.30)
        body = .45 * band(t, rng, 730, 5600) + .15 * band(t, rng, 320, 1070)
        body *= np.exp(-t / .042)
        for at, gain in ((.012, .49), (.021, .39), (.033, .31)):
            body += gain * band(t, rng, 430, 4880) * rise((t - at) / .0025) * np.exp(-np.maximum(t - at, 0) / .026)
        return body * edge(t, .003, .067)
    if kind in ('block', 'tick'):
        t = clock(.17)
        base = 763 if kind == 'block' else 511
        body = (.68 * sine(t * base) + .27 * sine(t * base * 1.493 + .23)) * np.exp(-t / .026)
        body += .19 * band(t, rng, 530, 3810) * np.exp(-t / .011)
        return body * edge(t, .002, .045)
    if kind == 'frame':
        t = clock(.28)
        body = oscillator(t, ((1, .67, .075), (1.58, .25, .04), (2.49, .18, .026)), 154)
        body += .25 * band(t, rng, 249, 2850) * np.exp(-t / .038)
        return body * edge(t, .0046, .075)
    t = clock(.163 if kind == 'open' else .109)
    body = .55 * band(t, rng, 2800, 6950) + .246 * band(t, rng, 790, 3290)
    return body * np.exp(-t / (.045 if kind == 'open' else .022)) * edge(t, .0038, .029)


class MusicMix:
    def __init__(self, bpm, beats, rng):
        self.seconds_per_beat = 60 / bpm
        self.rng = rng
        self.dry = blank(beats * self.seconds_per_beat)
        self.send = np.zeros_like(self.dry)

    def note(self, at, midi, beats, gain, voice, pan=0, room=.45):
        sound = instrument(voice, midi, beats * self.seconds_per_beat, self.rng)
        self.add(at, sound, gain, pan, room)

    def hit(self, at, kind, gain, pan=0, room=.15):
        self.add(at, percussion(kind, self.rng), gain, pan, room)

    def add(self, at, sound, gain, pan, room):
        at *= self.seconds_per_beat
        place(self.dry, at, sound, gain, pan, loop=True)
        if room:
            place(self.send, at, sound, gain * room, pan, loop=True)

    def finish(self, extent, cutoff, amount):
        samples = len(self.send)
        f = np.fft.rfftfreq(samples, 1 / RATE)
        damping = (1 + (f / cutoff) ** 6) ** -.5 * (f / (f + 115))
        filtered = np.fft.irfft(np.fft.rfft(self.send, axis=0) * damping[:, None], n=samples, axis=0)
        reflections = np.zeros_like(self.dry)
        for i, delay in enumerate(np.linspace(.026, extent, 30)):
            at = round((delay + self.rng.uniform(0, .014)) * RATE)
            gain = amount * (.14 if i < 4 else .073) * np.exp(-delay / (.44 * extent))
            blend = .36 * sine(i * .31)
            pair = filtered if i % 3 else filtered[:, ::-1]
            reflections[:, 0] += gain * (.72 + blend) * np.roll(pair[:, 0], at)
            reflections[:, 1] += gain * (.72 - blend) * np.roll(pair[:, 1], at + 36 + 12 * i)
        return self.dry + reflections


def master(signal, target_peak, loop=False):
    n = len(signal)
    pad = 0 if loop else 4096
    padded = np.pad(signal, ((pad, pad), (0, 0)))
    f = np.fft.rfftfreq(len(padded), 1 / RATE)
    highpass = f ** 2 / (f ** 2 + 28 ** 2)
    lowpass = (1 + (f / 14500) ** 6) ** -.5
    spectrum = np.fft.rfft(padded, axis=0) * (highpass * lowpass)[:, None]
    out = np.fft.irfft(spectrum, n=len(padded), axis=0)[pad:pad + n]
    if not loop:
        out *= edge(clock(n / RATE), .007, .026)[:, None]
    out = np.tanh(out / np.max(np.abs(out)) * .71)
    return out * (10 ** (target_peak / 20) / np.max(np.abs(out)))
