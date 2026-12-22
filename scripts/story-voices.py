"""Records story narration with Piper and checks every line by transcribing it back (roadmap item 93). Runs in GitHub Actions only.
usage: story-voices.py lines.json out_dir [voice]
Writes out_dir/<story>.mp3 and out_dir/times-<n>.json, and prints lines that a speech recognizer could not understand."""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel
sys.path.insert(0, str(Path(__file__).parent))
from speech_check import errors, plain, spoken

RATE, GAP = 22050, 0.45
stories = json.load(open(sys.argv[1])); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
voice = PiperVoice.load(sys.argv[3] if len(sys.argv) > 3 else "en_US-ljspeech-high.onnx")
ears = WhisperModel("base.en", device="cpu", compute_type="int8")
# (pace, variation): a little slower than the voice's own pace.
TAKES = [(1.12, 0.667), (1.2, 0.5), (1.12, 0.4), (1.28, 0.3), (1.2, 0.8), (1.05, 0.5)]
def take(text, settings):
    """Says a line and listens back. Returns (word error, sound, what was heard)."""
    config = SynthesisConfig(length_scale=settings[0], noise_scale=settings[1])
    sound = np.concatenate([c.audio_int16_array for c in voice.synthesize(spoken(text), syn_config=config)])
    # Whisper listens at 16 kHz.
    small = np.interp(np.arange(0, len(sound), RATE / 16000), np.arange(len(sound)), sound).astype(np.float32) / 32768
    heard = " ".join(s.text for s in ears.transcribe(np.concatenate([np.zeros(4000, np.float32), small, np.zeros(8000, np.float32)]), language="en", beam_size=3)[0])
    return errors(plain(text), plain(heard)), sound, heard

times, bad, total, wrong, seconds = {}, [], 0, 0.0, 0.0
for story in stories:
    pieces, at, rows = [np.zeros(int(RATE * 0.2), np.int16)], 0.2, []
    for line in story["lines"]:
        # The voice varies a little each time. When a take is hard to understand, try again and keep the clearest one.
        rate, sound, heard = take(line["text"], TAKES[0])
        for settings in TAKES[1:]:
            if rate <= 0.15: break
            again = take(line["text"], settings)
            if again[0] < rate: rate, sound, heard = again
        length = len(sound) / RATE
        rows.append([line["key"], round(at * 100), round((length + 0.12) * 100)])
        pieces += [sound, np.zeros(int(RATE * GAP), np.int16)]
        at += (len(sound) + int(RATE * GAP)) / RATE
        total += 1; wrong += rate
        if rate > 0.34: bad.append((story["id"], round(rate, 2), line["text"], heard.strip()))
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        with wave.open(f.name, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(np.concatenate(pieces).tobytes())
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", f.name, "-af", "loudnorm=I=-18:TP=-2", "-ac", "1", "-ar", str(RATE), "-b:a", "24k", "-map_metadata", "-1", "-write_xing", "0", str(out / (story["id"] + ".mp3"))], check=True)
    times[story["id"]] = rows; seconds += at
json.dump(times, open(out / f"times-{Path(sys.argv[1]).stem}.json", "w"))
print(f"{len(stories)} stories, {total} lines, {seconds / 60:.1f} minutes, average word error {wrong / max(1, total):.1%}, {len(bad)} lines to look at")
for row in bad: print("LOOK", *row, sep=" | ")
