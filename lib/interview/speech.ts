/*
 * The interviewer's voice (browser text-to-speech). Client-side only.
 * Everything here exists to stop the voice from breaking up:
 *  1. we keep a reference to every utterance (Chrome can garbage-collect one while it is still speaking)
 *  2. we wait a moment after cancel() before speak() (speaking at once clips or drops the start)
 *  3. we speak one sentence at a time (Chrome stops long utterances after about 15 seconds)
 *  4. we prefer voices that run on this computer (Google's online voices stutter and cut out)
 */

const keep = new Set<SpeechSynthesisUtterance>();
export function stopSpeaking() {
  window.speechSynthesis.cancel();
}
export const hasSpeech = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

// voices load a moment after the page opens: wait for them instead of using whatever is there first
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!hasSpeech()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      synth.removeEventListener("voiceschanged", done);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", done);
    window.setTimeout(done, 1500);
  });
}

const rank = (v: SpeechSynthesisVoice) => {
  let s = 0;
  if (v.localService) s += 50; // runs on this device: steady, no network
  if (/^en[-_]IN/i.test(v.lang)) s += 20;
  else if (/^en[-_](GB|US)/i.test(v.lang)) s += 10;
  if (/google/i.test(v.name)) s -= 30; // online voice: breaks up and stops after about 15 seconds
  return s;
};

export const englishVoices = (all: SpeechSynthesisVoice[]) =>
  all
    .filter((v) => /^en/i.test(v.lang))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 1);

export const pickVoice = (
  all: SpeechSynthesisVoice[],
  preferredURI?: string | null,
) => {
  const en = englishVoices(all);
  return en.find((v) => v.voiceURI === preferredURI) ?? en[0] ?? null;
};

export type Speaking = {
  done: Promise<boolean>; // true = finished, false = cancelled
  cancel: () => void;
};

export function speak(
  text: string,
  opts: {
    voice?: SpeechSynthesisVoice | null;
    rate?: number;
    onChar?: (charIndex: number) => void; // which character is being spoken (not every voice reports this)
  } = {},
): Speaking {
  if (!hasSpeech()) return { done: Promise.resolve(true), cancel: () => {} };

  const synth = window.speechSynthesis;
  const parts = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  let cancelled = false;
  let finished = false;
  let guard = 0;
  let resolveOuter: (ok: boolean) => void = () => {};
  const done = new Promise<boolean>((resolve) => {
    resolveOuter = resolve;
  });

  const finish = (ok: boolean) => {
    if (finished) return;
    finished = true;
    window.clearTimeout(guard);
    resolveOuter(ok);
  };

  const run = (i: number) => {
    if (cancelled) return finish(false);
    if (i >= parts.length) return finish(true);

    const start = parts.slice(0, i).join("").length; // where this sentence starts in the full text
    const u = new SpeechSynthesisUtterance(parts[i]);
    u.voice = opts.voice ?? null;
    u.lang = opts.voice?.lang ?? "en-IN";
    u.rate = opts.rate ?? 0.95;
    u.pitch = 1;
    u.volume = 1;
    u.onboundary = (e) => {
      if (!e.name || e.name === "word") opts.onChar?.(start + e.charIndex);
    };
    const next = () => {
      keep.delete(u);
      run(i + 1);
    };
    u.onend = next;
    u.onerror = next;
    keep.add(u);
    synth.speak(u);
  };

  stopSpeaking();
  window.setTimeout(() => run(0), 140);

  // never get stuck if the browser never reports the end
  guard = window.setTimeout(
    () => {
      cancelled = true;
      stopSpeaking();
      finish(true);
    },
    Math.max(8000, text.length * 130 + 3000),
  );

  return {
    done,
    cancel: () => {
      cancelled = true;
      stopSpeaking();
      finish(false);
    },
  };
}
