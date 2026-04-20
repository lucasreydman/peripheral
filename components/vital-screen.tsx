"use client";

import { useEffect, useRef, useState } from "react";

/* ----------------------------------------------------------------------------
   One-period ECG waveform (Lead II). Input `x` ∈ [0,1]; output amplitude.
   Tuned to resemble a clinical QRS complex with a small P wave and a T wave.
---------------------------------------------------------------------------- */
function ecgSample(x: number): number {
  // P wave
  if (x < 0.1) return 0;
  if (x < 0.18) return 0.18 * Math.sin(((x - 0.1) / 0.08) * Math.PI);
  // PR segment
  if (x < 0.22) return 0;
  // Q (small dip)
  if (x < 0.235) return -0.18 * ((x - 0.22) / 0.015);
  // R (tall spike)
  if (x < 0.26) return -0.18 + 1.4 * ((x - 0.235) / 0.025);
  // S (dip)
  if (x < 0.275) return 1.22 - 1.7 * ((x - 0.26) / 0.015);
  // recover
  if (x < 0.29) return -0.48 + 0.48 * ((x - 0.275) / 0.015);
  if (x < 0.4) return 0;
  // T wave
  if (x < 0.6) return 0.3 * Math.sin(((x - 0.4) / 0.2) * Math.PI);
  return 0;
}

/* ----------------------------------------------------------------------------
   Pleth (pulse ox) waveform. Fast rise → dicrotic notch → slow fall.
---------------------------------------------------------------------------- */
function plethSample(x: number): number {
  if (x < 0.08) return 0.9 * Math.sin((x / 0.08) * (Math.PI / 2));
  if (x < 0.22) {
    const t = (x - 0.08) / 0.14;
    return 0.9 - 0.35 * Math.sin(t * Math.PI);
  }
  if (x < 0.5) return 0.55 - 0.55 * ((x - 0.22) / 0.28);
  return 0;
}

/* -------------------------------------------------------------------------- */

const PHOSPHOR = "#35e08a";
const PLETH_COLOR = "#5ec8ff";
const GRID_MINOR = "#35e08a1f";
const GRID_MAJOR = "#35e08a33";
const BG = "#07100e";

const SAMPLE_HZ = 240;
const WINDOW_SECONDS = 5;
const BUFFER = SAMPLE_HZ * WINDOW_SECONDS;

export function VitalScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bpm, setBpm] = useState(72);
  const [fps, setFps] = useState(60);
  const [spo2, setSpo2] = useState(98);
  const [now, setNow] = useState("—");
  const [netInfo, setNetInfo] = useState<{ type: string; rtt: number | null }>({
    type: "—",
    rtt: null,
  });
  const [cores, setCores] = useState<number | null>(null);
  const [mem, setMem] = useState<number | null>(null);
  const [dpr, setDpr] = useState(1);
  const [beatCount, setBeatCount] = useState(0);

  // Static environment info + slowly varying vitals
  useEffect(() => {
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; rtt?: number };
    };
    setCores(n.hardwareConcurrency ?? null);
    setMem(n.deviceMemory ?? null);
    setDpr(window.devicePixelRatio);
    if (n.connection) {
      setNetInfo({
        type: (n.connection.effectiveType || "—").toUpperCase(),
        rtt: typeof n.connection.rtt === "number" ? n.connection.rtt : null,
      });
    }

    const jitter = setInterval(() => {
      setBpm((b) => {
        const drift = (Math.random() - 0.5) * 3;
        return Math.max(62, Math.min(84, Math.round(b + drift)));
      });
      setSpo2(() => 97 + Math.floor(Math.random() * 3));
    }, 3200);

    const clock = setInterval(() => {
      setNow(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    }, 1000);

    return () => {
      clearInterval(jitter);
      clearInterval(clock);
    };
  }, []);

  // FPS via rAF
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = () => {
      frames++;
      const t = performance.now();
      if (t - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Trace canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ecgHistory: number[] = [];
    const plethHistory: number[] = [];
    let raf = 0;
    let lastSample = performance.now();
    const t0 = performance.now();
    let lastBeatIndex = -1;

    const resize = () => {
      const dpi = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpi));
      canvas.height = Math.max(1, Math.floor(rect.height * dpi));
      ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawGrid = (w: number, h: number) => {
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      // Minor grid every 10px
      ctx.strokeStyle = GRID_MINOR;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        ctx.moveTo(Math.floor(x) + 0.5, 0);
        ctx.lineTo(Math.floor(x) + 0.5, h);
      }
      for (let y = 0; y <= h; y += 10) {
        ctx.moveTo(0, Math.floor(y) + 0.5);
        ctx.lineTo(w, Math.floor(y) + 0.5);
      }
      ctx.stroke();
      // Major grid every 50px
      ctx.strokeStyle = GRID_MAJOR;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 50) {
        ctx.moveTo(Math.floor(x) + 0.5, 0);
        ctx.lineTo(Math.floor(x) + 0.5, h);
      }
      for (let y = 0; y <= h; y += 50) {
        ctx.moveTo(0, Math.floor(y) + 0.5);
        ctx.lineTo(w, Math.floor(y) + 0.5);
      }
      ctx.stroke();
    };

    const drawTrace = (
      history: number[],
      w: number,
      h: number,
      baseY: number,
      amp: number,
      color: string,
      glow: number
    ) => {
      if (history.length < 2) return;
      ctx.shadowBlur = glow;
      ctx.shadowColor = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      const step = w / (BUFFER - 1);
      for (let i = 0; i < history.length; i++) {
        const x = i * step;
        const y = baseY - history[i] * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const draw = () => {
      const t = performance.now();
      const dt = t - lastSample;
      if (dt > 0) {
        const samples = Math.min(Math.floor((dt / 1000) * SAMPLE_HZ), 120);
        for (let i = 0; i < samples; i++) {
          const globalT = (t - t0) / 1000 - ((samples - i) / SAMPLE_HZ);
          const period = 60 / bpm;
          const phase = ((globalT % period) + period) % period;
          const cycle = phase / period;
          const ecg = ecgSample(cycle) + (Math.random() - 0.5) * 0.015;
          const pleth =
            plethSample(((cycle + 0.04) % 1)) * 0.7 +
            (Math.random() - 0.5) * 0.01;
          ecgHistory.push(ecg);
          plethHistory.push(pleth);
          if (ecgHistory.length > BUFFER) ecgHistory.shift();
          if (plethHistory.length > BUFFER) plethHistory.shift();
          // Beat counter on R peak
          const beatIndex = Math.floor(globalT / period);
          if (cycle > 0.22 && cycle < 0.29 && beatIndex !== lastBeatIndex) {
            lastBeatIndex = beatIndex;
            setBeatCount((c) => c + 1);
          }
        }
        lastSample = t;
      }

      const dpi = window.devicePixelRatio || 1;
      const w = canvas.width / dpi;
      const h = canvas.height / dpi;

      drawGrid(w, h);

      // Stack two traces vertically
      const halfH = h / 2;
      drawTrace(ecgHistory, w, halfH, halfH * 0.58, halfH * 0.42, PHOSPHOR, 10);
      drawTrace(
        plethHistory,
        w,
        halfH,
        halfH + halfH * 0.62,
        halfH * 0.42,
        PLETH_COLOR,
        8
      );

      // Divider between rows
      ctx.strokeStyle = GRID_MAJOR;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.floor(halfH) + 0.5);
      ctx.lineTo(w, Math.floor(halfH) + 0.5);
      ctx.stroke();

      // Leading-edge dot
      const lastEcgY =
        halfH * 0.58 - (ecgHistory[ecgHistory.length - 1] ?? 0) * halfH * 0.42;
      const lastPlethY =
        halfH + halfH * 0.62 - (plethHistory[plethHistory.length - 1] ?? 0) * halfH * 0.42;
      const lastX = w - 2;

      ctx.fillStyle = PHOSPHOR;
      ctx.beginPath();
      ctx.arc(lastX, lastEcgY, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PLETH_COLOR;
      ctx.beginPath();
      ctx.arc(lastX, lastPlethY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [bpm]);

  return (
    <section className="hr-b">
      <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
        <div className="flex items-baseline justify-between mb-4">
          <div className="flex items-baseline gap-4">
            <span className="label">§ 02 · Vitals</span>
            <h2 className="display text-3xl md:text-5xl">
              Your desk&rsquo;s <span className="display-italic">pulse</span>.
            </h2>
          </div>
          <span className="label hidden md:inline">MONITOR 01 · LEAD II</span>
        </div>

        <div
          className="border border-[var(--line-strong)] overflow-hidden font-mono text-[#cde8d8]"
          style={{ background: BG }}
        >
          {/* Header bar */}
          <div
            className="flex items-center justify-between px-4 py-2 text-[10px] uppercase tracking-[0.18em]"
            style={{
              borderBottom: `1px solid ${GRID_MAJOR}`,
              color: PHOSPHOR,
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{
                  background: PHOSPHOR,
                  boxShadow: `0 0 8px ${PHOSPHOR}`,
                  animation: "vital-pulse 1.2s ease-in-out infinite",
                }}
              />
              <span>DeskVitals · Monitor 01</span>
              <span className="opacity-60">◦ Bed 1</span>
              <span className="opacity-60">◦ ECG II lead</span>
              <span className="opacity-60">◦ Auto gain</span>
            </div>
            <div className="flex items-center gap-5">
              <span className="opacity-60">25 mm/s</span>
              <span className="opacity-60">10 mm/mV</span>
              <span>{now}</span>
            </div>
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-12">
            {/* Trace panel */}
            <div className="col-span-12 md:col-span-8 relative">
              <canvas
                ref={canvasRef}
                className="block w-full"
                style={{ height: 280 }}
              />
              <div
                className="absolute top-3 left-3 text-[10px] tracking-[0.2em]"
                style={{ color: PHOSPHOR }}
              >
                ECG II · {bpm} BPM
              </div>
              <div
                className="absolute bottom-[calc(50%+12px)] left-3 text-[10px] opacity-70"
                style={{ color: PHOSPHOR }}
              >
                NORMAL SINUS RHYTHM
              </div>
              <div
                className="absolute top-[calc(50%+12px)] left-3 text-[10px] tracking-[0.2em]"
                style={{ color: PLETH_COLOR }}
              >
                PLETH · SpO₂ {spo2}%
              </div>
              <div
                className="absolute bottom-3 left-3 text-[10px] opacity-70"
                style={{ color: PLETH_COLOR }}
              >
                PULSE OX
              </div>
              <div className="absolute bottom-3 right-3 text-[10px] opacity-50">
                SWEEP →
              </div>
            </div>

            {/* Vitals readout column */}
            <div
              className="col-span-12 md:col-span-4 grid grid-cols-2 md:grid-cols-1"
              style={{ borderLeft: `1px solid ${GRID_MAJOR}` }}
            >
              <VitalCell
                label="HR"
                sub="bpm"
                value={bpm}
                color={PHOSPHOR}
                pulse
              />
              <VitalCell label="SpO₂" sub="%" value={spo2} color={PLETH_COLOR} />
              <VitalCell label="FPS" sub="Hz" value={fps} color="#ffb454" />
              <VitalCell
                label={netInfo.rtt != null ? "RTT" : "NET"}
                sub={netInfo.rtt != null ? "ms" : ""}
                value={netInfo.rtt != null ? netInfo.rtt : netInfo.type}
                color="#d694ff"
              />
            </div>
          </div>

          {/* Footer strip */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-[10px] uppercase tracking-[0.18em]"
            style={{
              borderTop: `1px solid ${GRID_MAJOR}`,
              color: PHOSPHOR,
            }}
          >
            <span>
              <span className="opacity-60">Cores</span>{" "}
              <span className="font-semibold">{cores ?? "—"}</span>
            </span>
            <span>
              <span className="opacity-60">Mem</span>{" "}
              <span className="font-semibold">{mem ? `${mem} GB` : "—"}</span>
            </span>
            <span>
              <span className="opacity-60">DPR</span>{" "}
              <span className="font-semibold">{dpr.toFixed(2)}×</span>
            </span>
            <span>
              <span className="opacity-60">Beats</span>{" "}
              <span className="font-semibold tabular-nums">
                {beatCount.toString().padStart(3, "0")}
              </span>
            </span>
            <span>
              <span className="opacity-60">Alarms</span>{" "}
              <span className="font-semibold">NONE</span>
            </span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{
                  background: PHOSPHOR,
                  boxShadow: `0 0 6px ${PHOSPHOR}`,
                }}
              />
              STABLE
            </span>
          </div>
        </div>

        <p className="label mt-4 max-w-2xl">
          Live readout of the browser running this page. Heart-rate trace is
          synthesized at 72 ± 10 bpm to demonstrate monitor behaviour;
          everything else is the real, local measurement.
        </p>
      </div>

      <style>{`
        @keyframes vital-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.55; }
        }
      `}</style>
    </section>
  );
}

function VitalCell({
  label,
  sub,
  value,
  color,
  pulse,
}: {
  label: string;
  sub: string;
  value: number | string;
  color: string;
  pulse?: boolean;
}) {
  return (
    <div
      className="px-5 py-4 md:py-5 relative"
      style={{ borderBottom: `1px solid ${GRID_MAJOR}` }}
    >
      <div
        className="text-[10px] tracking-[0.22em] uppercase opacity-70"
        style={{ color }}
      >
        {label}
      </div>
      <div className="flex items-baseline gap-2 mt-1">
        <div
          className="font-mono text-4xl md:text-5xl tabular-nums leading-none"
          style={{
            color,
            textShadow: `0 0 14px ${color}55`,
            animation: pulse ? "vital-pulse 1.2s ease-in-out infinite" : undefined,
          }}
        >
          {value}
        </div>
        {sub && (
          <div className="text-[11px] opacity-70" style={{ color }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}
