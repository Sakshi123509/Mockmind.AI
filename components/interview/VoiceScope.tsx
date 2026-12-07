"use client";

import { useEffect, useRef } from "react";

export type ScopePhase = "speaking" | "listening" | "thinking";

type Props = {
  phase: ScopePhase;
  analyser: AnalyserNode | null; // when set, the "You" line draws the real microphone signal
};

const makeBuf = (n: number) => new Uint8Array(n);

/*
 * Two voice lines, like an oscilloscope: the interviewer on top, the candidate below.
 * The active speaker's line swells; the other stays flat. With the microphone on,
 * the candidate's line is the real signal from the mic.
 */
export default function VoiceScope({ phase, analyser }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<ScopePhase>(phase);
  const analyserRef = useRef<AnalyserNode | null>(analyser);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    analyserRef.current = analyser;
  }, [analyser]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const c: CanvasRenderingContext2D = context;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(canvas);
    const colorA = css.getPropertyValue("--ia-a").trim() || "#38bdf8";
    const colorB = css.getPropertyValue("--ia-b").trim() || "#34d399";
    const gridColor = css.getPropertyValue("--ia-grid").trim() || "rgba(255,255,255,0.05)";

    let w = 0;
    let h = 0;
    let t = 0;
    let raf = 0;
    let ampA = reduce ? 0.3 : 0.08;
    let ampB = reduce ? 0.3 : 0.08;
    let buf: ReturnType<typeof makeBuf> | null = null;

    const trace = (mid: number, amp: number, color: string, seed: number, data: Uint8Array | null) => {
      const n = Math.max(2, Math.floor(w / 3));
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = i / n;
        const envelope = Math.pow(Math.sin(Math.PI * p), 1.1); // taper to the edges
        const v = data
          ? ((data[Math.floor(p * (data.length - 1))] - 128) / 128) * 2.4
          : Math.sin(p * 24 + t * 3 + seed) * 0.55 +
            Math.sin(p * 9 - t * 2.1 + seed * 2) * 0.35 +
            Math.sin(p * 51 + t * 5.5) * 0.18;
        const y = mid + v * amp * envelope * (h / 4);
        if (i === 0) c.moveTo(p * w, y);
        else c.lineTo(p * w, y);
      }
      c.strokeStyle = color;
      c.lineWidth = 1.7;
      c.lineJoin = "round";
      c.shadowColor = color;
      c.shadowBlur = amp > 0.3 ? 12 : 0;
      c.stroke();
      c.shadowBlur = 0;
    };

    const draw = () => {
      c.clearRect(0, 0, w, h);

      // faint vertical ticks and the two centre lines
      c.strokeStyle = gridColor;
      c.lineWidth = 1;
      for (let x = 0; x <= w; x += 36) {
        c.beginPath();
        c.moveTo(x + 0.5, 0);
        c.lineTo(x + 0.5, h);
        c.stroke();
      }
      const lane = h / 2;
      c.setLineDash([2, 6]);
      for (const mid of [lane * 0.5, lane * 1.5]) {
        c.beginPath();
        c.moveTo(0, mid);
        c.lineTo(w, mid);
        c.stroke();
      }
      c.setLineDash([]);

      trace(lane * 0.5, ampA, colorA, 0, null);

      const a = analyserRef.current;
      if (a) {
        if (!buf || buf.length !== a.fftSize) buf = makeBuf(a.fftSize);
        a.getByteTimeDomainData(buf);
        trace(lane * 1.5, 1, colorB, 1, buf);
      } else {
        trace(lane * 1.5, ampB, colorB, 1.7, null);
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(); // no animation loop, so redraw once per size change
    };

    const tick = () => {
      t += 0.016;
      const ph = phaseRef.current;
      ampA += ((ph === "speaking" ? 0.62 : 0.07) - ampA) * 0.07;
      ampB += ((ph === "listening" ? 0.5 : 0.07) - ampB) * 0.07;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (!reduce) tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="ia-scope" data-phase={phase}>
      <canvas
        ref={canvasRef}
        className="ia-canvas"
        role="img"
        aria-label="Two voice lines: the interviewer above, you below"
      />
      <span className="ia-lane ia-lane-a">Interviewer</span>
      <span className="ia-lane ia-lane-b">You</span>
    </div>
  );
}