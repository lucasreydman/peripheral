"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Spec } from "@/components/ui";

type ChannelSide = "L" | "R" | "C";

const FREQUENCIES = [30, 60, 100, 200, 440, 1000, 2000, 5000, 10000, 15000, 20000];

export function HeadphonesTester() {
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const sweepTimerRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const [volume, setVolume] = useState(0.2);
  const [freq, setFreq] = useState(440);
  const [channel, setChannel] = useState<ChannelSide>("C");
  const [playing, setPlaying] = useState(false);
  const [sweepActive, setSweepActive] = useState(false);
  const [sweepPct, setSweepPct] = useState(0);
  const [pan, setPan] = useState(0);
  const [waveform, setWaveform] = useState<number[]>(() => new Array(120).fill(0));
  const [sampleRate, setSampleRate] = useState<number | null>(null);
  const [activeTest, setActiveTest] = useState<string>("—");

  const ensureCtx = () => {
    if (!ctxRef.current) {
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      setSampleRate(ctx.sampleRate);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyserRef.current = analyser;
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };

  const stopTone = () => {
    if (sweepTimerRef.current) {
      cancelAnimationFrame(sweepTimerRef.current);
      sweepTimerRef.current = null;
    }
    setSweepActive(false);
    setSweepPct(0);
    try {
      oscRef.current?.stop();
    } catch {}
    oscRef.current?.disconnect();
    gainRef.current?.disconnect();
    pannerRef.current?.disconnect();
    oscRef.current = null;
    gainRef.current = null;
    pannerRef.current = null;
    setPlaying(false);
  };

  const playTone = (hz: number, side: ChannelSide) => {
    const ctx = ensureCtx();
    stopTone();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = "sine";
    osc.frequency.value = hz;
    const panValue = side === "L" ? -1 : side === "R" ? 1 : 0;
    panner.pan.value = panValue;
    setPan(panValue);
    // Smooth ramps to avoid clicks
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);
    if (analyserRef.current) panner.connect(analyserRef.current);
    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    pannerRef.current = panner;
    setFreq(hz);
    setChannel(side);
    setPlaying(true);
    setActiveTest(
      side === "C" ? `${hz} Hz · center` : `${hz} Hz · ${side === "L" ? "left" : "right"}`
    );
  };

  const startSweep = () => {
    const ctx = ensureCtx();
    stopTone();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = "sine";
    const now = ctx.currentTime;
    const dur = 7;
    osc.frequency.setValueAtTime(20, now);
    osc.frequency.exponentialRampToValueAtTime(20000, now + dur);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.05);
    gain.gain.setValueAtTime(volume, now + dur - 0.2);
    gain.gain.linearRampToValueAtTime(0, now + dur);
    panner.pan.value = 0;
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);
    if (analyserRef.current) panner.connect(analyserRef.current);
    osc.start();
    osc.stop(now + dur);
    oscRef.current = osc;
    gainRef.current = gain;
    pannerRef.current = panner;
    setPlaying(true);
    setSweepActive(true);
    setActiveTest("Sweep · 20 Hz → 20 kHz");
    setChannel("C");
    const t0 = performance.now();
    const tick = () => {
      const el = (performance.now() - t0) / 1000;
      const p = Math.min(1, el / dur);
      setSweepPct(p * 100);
      const hz = 20 * Math.pow(1000, p);
      setFreq(Math.round(hz));
      if (p < 1) {
        sweepTimerRef.current = requestAnimationFrame(tick);
      } else {
        setSweepActive(false);
        setPlaying(false);
        oscRef.current = null;
      }
    };
    sweepTimerRef.current = requestAnimationFrame(tick);
  };

  const startBalance = () => {
    const ctx = ensureCtx();
    stopTone();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = "sine";
    osc.frequency.value = 440;
    const now = ctx.currentTime;
    const dur = 8;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.05);
    gain.gain.setValueAtTime(volume, now + dur - 0.2);
    gain.gain.linearRampToValueAtTime(0, now + dur);
    panner.pan.setValueAtTime(-1, now);
    panner.pan.linearRampToValueAtTime(1, now + dur / 2);
    panner.pan.linearRampToValueAtTime(-1, now + dur);
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);
    if (analyserRef.current) panner.connect(analyserRef.current);
    osc.start();
    osc.stop(now + dur);
    oscRef.current = osc;
    gainRef.current = gain;
    pannerRef.current = panner;
    setPlaying(true);
    setActiveTest("Balance · L ↔ R");
    const t0 = performance.now();
    const tick = () => {
      const el = (performance.now() - t0) / 1000;
      if (el >= dur) {
        setPlaying(false);
        setPan(0);
        return;
      }
      const phase = (el % dur) / dur;
      const p = phase < 0.5 ? -1 + 4 * phase : 3 - 4 * phase;
      setPan(p);
      sweepTimerRef.current = requestAnimationFrame(tick);
    };
    sweepTimerRef.current = requestAnimationFrame(tick);
  };

  // Volume changes live
  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.05);
    }
  }, [volume]);

  // Waveform visualizer
  useEffect(() => {
    if (!playing) {
      setWaveform(new Array(120).fill(0));
      return;
    }
    const analyser = analyserRef.current;
    if (!analyser) return;
    const buf = new Uint8Array(analyser.fftSize);
    let raf = 0;
    const step = Math.floor(buf.length / 120);
    const loop = () => {
      analyser.getByteTimeDomainData(buf);
      const out = new Array(120).fill(0) as number[];
      for (let i = 0; i < 120; i++) {
        out[i] = (buf[i * step] - 128) / 128;
      }
      setWaveform(out);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopTone();
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const chBtn = (s: ChannelSide, label: string, sub: string) => (
    <button
      onClick={() => playTone(freq, s)}
      className={`flex-1 hr-l first:border-l-0 px-4 py-5 text-left transition-colors ${
        channel === s && playing ? "bg-[var(--mod)] text-[var(--accent-ink)]" : "hover:bg-card"
      }`}
    >
      <div className="label">{label}</div>
      <div className="display text-4xl mt-2">{sub}</div>
    </button>
  );

  return (
    <>
      {/* Visualizer + controls */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10 grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-baseline justify-between mb-3">
              <div className="flex items-baseline gap-4">
                <span className="label">§ Signal</span>
                <h2 className="display text-2xl">Pure tone generator.</h2>
              </div>
              <span className="label">
                {playing ? (
                  <>
                    <span className="live-dot mr-2" />
                    OUTPUT · {freq} Hz
                  </>
                ) : (
                  <>
                    <span className="idle-dot mr-2" />
                    STANDBY
                  </>
                )}
              </span>
            </div>

            {/* Waveform */}
            <div
              style={{ height: 280 }}
              className="relative w-full bg-card border border-[var(--line-strong)] overflow-hidden"
            >
              <svg
                viewBox="0 0 480 120"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
              >
                {/* Baseline */}
                <line
                  x1="0"
                  y1="60"
                  x2="480"
                  y2="60"
                  stroke="currentColor"
                  strokeOpacity="0.15"
                />
                {/* Waveform */}
                <polyline
                  fill="none"
                  stroke="var(--mod, var(--accent))"
                  strokeWidth="1.5"
                  points={waveform
                    .map((v, i) => `${(i / (waveform.length - 1)) * 480},${60 + v * 50}`)
                    .join(" ")}
                />
              </svg>

              <span className="absolute top-3 left-3 label">05 · WAVEFORM</span>
              <span className="absolute top-3 right-3 label">
                {sampleRate ? `${(sampleRate / 1000).toFixed(1)} kHz` : "—"}
              </span>
              <span className="absolute bottom-3 left-3 label">{activeTest}</span>
              <span className="absolute bottom-3 right-3 label">
                PAN {pan > 0.02 ? `R ${(pan * 100).toFixed(0)}%` : pan < -0.02 ? `L ${(-pan * 100).toFixed(0)}%` : "CENTER"}
              </span>

              {/* Pan indicator */}
              <div className="absolute inset-x-6 bottom-6 h-[2px] bg-[var(--line-strong)]">
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[var(--mod,var(--accent))] transition-[left] duration-100"
                  style={{ left: `calc(${((pan + 1) / 2) * 100}% - 6px)` }}
                />
              </div>
            </div>

            {/* Sweep progress bar */}
            {sweepActive && (
              <div className="mt-3">
                <div className="flex items-baseline justify-between label mb-1">
                  <span>20 Hz</span>
                  <span className="mono">{freq} Hz</span>
                  <span>20 kHz</span>
                </div>
                <div className="h-1.5 bg-card hr-t hr-b hr-l hr-r relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-[var(--mod,var(--accent))]"
                    style={{ width: `${sweepPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Main test controls */}
            <div className="mt-6 grid grid-cols-12 gap-4">
              {/* Channel selector */}
              <div className="col-span-12">
                <div className="label mb-2">Channel test · {freq} Hz</div>
                <div className="flex bg-card hr-t hr-b hr-l hr-r">
                  {chBtn("L", "Left only", "L")}
                  {chBtn("C", "Both / center", "L+R")}
                  {chBtn("R", "Right only", "R")}
                </div>
              </div>
            </div>

            {/* Frequency palette */}
            <div className="mt-6">
              <div className="label mb-2">Pure tones</div>
              <div className="flex flex-wrap gap-2">
                {FREQUENCIES.map((hz) => (
                  <button
                    key={hz}
                    onClick={() => playTone(hz, channel)}
                    className={`mono text-xs px-3 py-2 border border-[var(--line-strong)] transition-colors ${
                      playing && freq === hz
                        ? "bg-[var(--mod)] text-[var(--accent-ink)] border-[var(--mod)]"
                        : "hover:bg-card"
                    }`}
                  >
                    {hz < 1000 ? `${hz} Hz` : `${hz / 1000} kHz`}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 items-center">
              <Button onClick={startSweep}>Run 20 Hz → 20 kHz sweep</Button>
              <Button variant="ghost" onClick={startBalance}>
                L ↔ R balance sweep
              </Button>
              <Button variant="danger" onClick={stopTone} disabled={!playing}>
                ■ Stop
              </Button>
              <Button variant="ghost" href="/">
                Return to dashboard →
              </Button>
            </div>
          </div>

          {/* Side panel */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="label mb-3">Master</div>
            <div className="space-y-4">
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="label">Volume</span>
                  <span className="mono text-xs tabular-nums">
                    {(volume * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.5}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-[var(--mod,var(--accent))]"
                />
                <p className="mono text-xs text-ink-muted mt-2">
                  Keep below 50% to protect your ears. Set it to a comfortable
                  level on a neutral tone first.
                </p>
              </div>

              <div className="pt-4 hr-t">
                <div className="label mb-3">Test</div>
                <div className="space-y-1">
                  <Spec label="Active" value={activeTest} highlight={playing} />
                  <Spec label="Frequency" value={`${freq} Hz`} />
                  <Spec
                    label="Channel"
                    value={
                      channel === "L"
                        ? "Left only"
                        : channel === "R"
                          ? "Right only"
                          : "Both"
                    }
                  />
                  <Spec
                    label="Pan"
                    value={
                      pan > 0.02
                        ? `+${pan.toFixed(2)} R`
                        : pan < -0.02
                          ? `${pan.toFixed(2)} L`
                          : "0.00 C"
                    }
                  />
                  <Spec
                    label="Sample rate"
                    value={sampleRate ? `${sampleRate.toLocaleString()} Hz` : "—"}
                  />
                  <Spec
                    label="Engine"
                    value="Web Audio API"
                  />
                </div>
              </div>

              <div className="pt-4 hr-t">
                <div className="label mb-2">Check-list</div>
                <ul className="mono text-xs space-y-2">
                  <li>◦ Tone hits the correct ear (L / R)</li>
                  <li>◦ Sweep plays continuously without drop-outs</li>
                  <li>◦ Bass tones (30–100 Hz) are audible</li>
                  <li>◦ Highs (10–20 kHz) resolve cleanly</li>
                  <li>◦ Balance pan feels equal-loudness</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
