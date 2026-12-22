"""Natural voices for the app's characters, made with Piper in GitHub Actions only (no participant input, no paid service).
usage: character-voices.py audition            measures candidate voices: pitch, pace and how well a recognizer understands them
       character-voices.py record in.json out.json   records [{key,name,text}] with the voices in CAST, keeping the clearest of several takes
"""
import base64, json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
from piper import PiperVoice, SynthesisConfig
sys.path.insert(0, str(Path(__file__).parent))
from speech_check import errors, plain, spoken

ears = WhisperModel("base.en", device="cpu", compute_type="int8")
voices = {}
def voice(name):
    if name not in voices: voices[name] = PiperVoice.load(name + ".onnx")
    return voices[name]
def say(text, model, speaker=None, pace=1.1, noise=.6):
    v = voice(model)
    config = SynthesisConfig(speaker_id=speaker, length_scale=pace, noise_scale=noise)
    return np.concatenate([c.audio_int16_array for c in v.synthesize(spoken(text), syn_config=config)]), v.config.sample_rate
def hear(sound, rate):
    small = np.interp(np.arange(0, len(sound), rate / 16000), np.arange(len(sound)), sound).astype(np.float32) / 32768
    return " ".join(s.text for s in ears.transcribe(np.concatenate([np.zeros(4000, np.float32), small, np.zeros(8000, np.float32)]), language="en", beam_size=3)[0])
def pitch(sound, rate):
    """Median pitch in Hz, from autocorrelation of loud 40 ms frames."""
    x, size, found = sound.astype(np.float64), int(rate * .04), []
    loud = np.percentile(np.abs(x), 80)
    for at in range(0, len(x) - size, size):
        f = x[at:at + size]
        if np.abs(f).max() < loud: continue
        f = f - f.mean(); c = np.correlate(f, f, "full")[size - 1:]
        lo, hi = int(rate / 320), int(rate / 70)
        k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .45 * c[0]: found.append(rate / k)
    return float(np.median(found)) if found else 0.0

# Six people who should be easy to tell apart. Filled in from the audition's numbers.
# (voice, speaker, pace). Pitch rises from Alex to Morgan, as in the first recordings, and all six are slow and clear.
CROWD = "en_US-libritts_r-medium"
CAST = {
    "Alex": ("en_US-norman-medium", None, 1.12), "Jordan": ("en_US-bryce-medium", None, .96), "Riley": ("en_US-kristin-medium", None, 1.0),
    "Casey": (CROWD, 777, 1.16), "Sam": (CROWD, 170, 1.16), "Morgan": (CROWD, 656, 1.16),
}

if sys.argv[1] == "audition":
    lines = ["Hello again. Where should we put the warm towels?", "Of course. You can return whenever you choose, and no answer is required.", "Check the prices and your remaining practice money before you pay."]
    picks = [(m, None) for m in ("en_US-kristin-medium", "en_US-john-medium", "en_US-norman-medium", "en_US-bryce-medium", "en_US-ljspeech-high") if Path(m + ".onnx").exists()]
    crowd = "en_US-libritts_r-medium"
    picks += [(crowd, int(s)) for s in np.linspace(3, voice(crowd).config.num_speakers - 5, 60)]
    for model, speaker in picks:
        wrong, tones, words, seconds = [], [], 0, 0
        for text in lines:
            sound, rate = say(text, model, speaker)
            wrong.append(errors(plain(text), plain(hear(sound, rate)))); tones.append(pitch(sound, rate)); words += len(text.split()); seconds += len(sound) / rate
        level = np.abs(sound.astype(np.float64)); quiet = 20 * np.log10((np.percentile(level, 10) + 1) / (np.percentile(level, 95) + 1))
        print(f"VOICE {model} {speaker} pitch {np.median(tones):.0f} spread {max(tones) - min(tones):.0f} error {np.mean(wrong):.2f} pace {words / seconds:.2f} floor {quiet:.0f}", flush=True)
else:
    out, worst = {}, []
    for row in json.load(open(sys.argv[2])):
        model, speaker, pace = CAST[row["name"]]; best = None
        for noise, slow in ((.6, 1), (.45, 1.06), (.35, 1.1), (.75, 1), (.3, 1.18)):
            sound, rate = say(row["text"], model, speaker, pace * slow, noise)
            rate_wrong = errors(plain(row["text"]), plain(hear(sound, rate)))
            if best is None or rate_wrong < best[0]: best = (rate_wrong, sound, rate)
            if best[0] <= .1: break
        wrong, sound, rate = best
        if wrong > .3: worst.append((round(wrong, 2), row["name"], row["text"]))
        with tempfile.TemporaryDirectory() as folder:
            wav, mp3 = folder + "/a.wav", folder + "/a.mp3"
            with wave.open(wav, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(np.concatenate([np.zeros(int(rate * .08), np.int16), sound, np.zeros(int(rate * .15), np.int16)]).tobytes())
            subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", wav, "-af", "loudnorm=I=-18:TP=-2", "-ac", "1", "-ar", "22050", "-b:a", "24k", "-map_metadata", "-1", mp3], check=True)
            out[row["key"]] = base64.b64encode(Path(mp3).read_bytes()).decode()
    json.dump(out, open(sys.argv[3], "w"))
    print(len(out), "lines recorded,", sum(map(len, out.values())) // 1000, "KB;", len(worst), "to look at")
    for row in worst: print("LOOK", *row, sep=" | ")
