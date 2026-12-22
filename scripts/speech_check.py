"""Turns written lines into spoken words, and compares what was said with what a recognizer heard. Used by both voice recorders."""
import re

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()

def number(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + (" " + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + number(n % 100) if n % 100 else "")
    return str(n)
def spoken(text):
    """What the voice should say: money and times in words, quotes dropped."""
    text = re.sub(r"[“”\"]", "", text).replace("’", "'")
    text = re.sub(r"\$(\d+)\.(\d\d)", lambda m: number(int(m[1])) + " dollars and " + number(int(m[2])) + " cents", text)
    text = re.sub(r"\$(\d+)", lambda m: number(int(m[1])) + (" dollar" if m[1] == "1" else " dollars"), text)
    text = re.sub(r"\b(\d{1,2}):00\b", r"\1", text)
    text = re.sub(r"\b(\d{1,2}):0(\d)\b", lambda m: number(int(m[1])) + " oh " + number(int(m[2])), text)
    text = re.sub(r"\b(\d{1,2}):(\d\d)\b", lambda m: number(int(m[1])) + " " + number(int(m[2])), text)
    text = re.sub(r"\b(am|pm)\b", lambda m: m[1][0].upper() + " M", text)
    text = re.sub(r"\b911\b", "nine one one", text)
    text = re.sub(r"\b\d{1,3}\b", lambda m: number(int(m[0])), text)
    return text.replace(" · ", ". ")
def plain(text):
    text = re.sub(r"\d+", lambda m: " " + " ".join(ONES[int(c)] if len(m[0]) != 2 else "" for c in m[0]) + (number(int(m[0])) if len(m[0]) == 2 else "") + " ", spoken(text).lower())
    return re.sub(r"[^a-z ]", "", text.replace("-", " ")).split()
def errors(want, got):
    """Word error rate."""
    row = list(range(len(got) + 1))
    for i, w in enumerate(want, 1):
        prev, row[0] = row[0], i
        for j, g in enumerate(got, 1): prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (w != g))
    return row[-1] / max(1, len(want))
