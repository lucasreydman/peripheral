"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Spec } from "@/components/ui";

type MicInfo = {
  label: string;
  sampleRate: number;
  channelCount: number;
  autoGainControl: boolean | undefined;
  echoCancellation: boolean | undefined;
  noiseSuppression: boolean | undefined;
  latency: number | undefined;
};

const BARS = 64;

export function MicTester() {
  const [state, setState] = useState<"idle" | "requesting" | "live" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<MicInfo | null>(null);
  const [levels, setLevels] = useState<number[]>(() => new Array(BARS).fill(0));
  const [peak, setPeak] = useState(0);
  const [peakHold, setPeakHold] = useState(0);
  const [recState, setRecState] = useState<"idle" | "recording" | "ready">("idle");
  const [recUrl, setRecUrl] = useState<string | null>(null);
  const [recMs, setRecMs] = useState(0);
  const [detected, setDetected] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>();

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recStartRef = useRef<number>(0);
  const recTimerRef = useRef<number | null>(null);

  const stopAll = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    analyserRef.current = null;
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    if (recTimerRef.current) clearInterval(recTimerRef.current);
    setState("idle");
    setInfo(null);
  };

  const start = async (deviceId?: string) => {
    setErr(null);
    setState("requesting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
        video: false,
      });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = s;

      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(s);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyserRef.current = analyser;

      const track = s.getAudioTracks()[0];
      const settings = track.getSettings() as MediaTrackSettings & {
        autoGainControl?: boolean;
        echoCancellation?: boolean;
        noiseSuppression?: boolean;
        latency?: number;
        sampleRate?: number;
        channelCount?: number;
      };
      setInfo({
        label: track.label || "Default microphone",
        sampleRate: settings.sampleRate ?? ctx.sampleRate,
        channelCount: settings.channelCount ?? 1,
        autoGainControl: settings.autoGainControl,
        echoCancellation: settings.echoCancellation,
        noiseSuppression: settings.noiseSuppression,
        latency: settings.latency,
      });
      setActiveId(settings.deviceId);
      setState("live");
      setPeakHold(0);

      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((d) => d.kind === "audioinput"));
    } catch (e) {
      setState("error");
      setErr(errMsg(e));
    }
  };

  // Analyser loop
  useEffect(() => {
    if (state !== "live") return;
    const analyser = analyserRef.current;
    if (!analyser) return;
    const bufLen = analyser.fftSize;
    const td = new Uint8Array(bufLen);
    const fd = new Uint8Array(analyser.frequencyBinCount);
    let raf = 0;
    let holdT = performance.now();
    let holdVal = 0;

    const loop = () => {
      analyser.getByteTimeDomainData(td);
      analyser.getByteFrequencyData(fd);

      // RMS for peak level from time domain
      let sum = 0;
      let maxA = 0;
      for (let i = 0; i < td.length; i++) {
        const v = (td[i] - 128) / 128;
        sum += v * v;
        if (Math.abs(v) > maxA) maxA = Math.abs(v);
      }
      const rms = Math.sqrt(sum / td.length);
      const p = Math.min(1, rms * 2.2);
      setPeak(p);
      if (p > 0.05) setDetected(true);

      // Peak hold with slow decay
      if (maxA > holdVal) {
        holdVal = maxA;
        holdT = performance.now();
      } else if (performance.now() - holdT > 600) {
        holdVal = Math.max(0, holdVal - 0.02);
      }
      setPeakHold(holdVal);

      // Bar levels from frequency data
      const out = new Array(BARS).fill(0) as number[];
      const step = Math.floor(fd.length / BARS);
      for (let i = 0; i < BARS; i++) {
        let s = 0;
        for (let j = 0; j < step; j++) s += fd[i * step + j];
        out[i] = (s / step) / 255;
      }
      setLevels(out);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  // Mount: list devices (labels blank until permission)
  useEffect(() => {
    navigator.mediaDevices
      ?.enumerateDevices()
      .then((list) =>
        setDevices(list.filter((d) => d.kind === "audioinput"))
      )
      .catch(() => {});
    return () => stopAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const record = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    setRecUrl(null);
    const rec = new MediaRecorder(streamRef.current);
    recorderRef.current = rec;
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
      const url = URL.createObjectURL(blob);
      setRecUrl(url);
      setRecState("ready");
      if (recTimerRef.current) clearInterval(recTimerRef.current);
    };
    rec.start();
    recStartRef.current = performance.now();
    setRecState("recording");
    recTimerRef.current = window.setInterval(() => {
      setRecMs(performance.now() - recStartRef.current);
    }, 50);
  };

  const stopRec = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  return (
    <>
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10 grid grid-cols-12 gap-6">
          {/* Visualizer */}
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-baseline justify-between mb-3">
              <div className="flex items-baseline gap-4">
                <span className="label">§ Spectrum</span>
                <h2 className="display text-2xl">
                  Speak, clap, hum. We plot the room.
                </h2>
              </div>
              <span className="label">
                {state === "live" ? (
                  <>
                    <span className="live-dot mr-2" />
                    INPUT · {(peak * 100).toFixed(0)}%
                  </>
                ) : (
                  <>
                    <span className="idle-dot mr-2" />
                    {state === "error" ? "ERROR" : "STANDBY"}
                  </>
                )}
              </span>
            </div>

            <div
              style={{ height: 320 }}
              className="relative w-full bg-card border border-[var(--line-strong)] overflow-hidden"
            >
              {state !== "live" && (
                <div className="absolute inset-0 flex items-center justify-center text-center p-6">
                  {state === "idle" && (
                    <div>
                      <p className="display-italic text-3xl md:text-5xl">
                        Grant mic access.
                      </p>
                      <p className="text-ink-muted mt-3 max-w-md mx-auto">
                        Live waveform processed locally — never uploaded.
                      </p>
                      <div className="mt-5">
                        <Button onClick={() => start()}>Start microphone</Button>
                      </div>
                    </div>
                  )}
                  {state === "requesting" && (
                    <p className="display-italic text-3xl text-ink-muted">
                      Waiting for permission…
                    </p>
                  )}
                  {state === "error" && (
                    <div>
                      <p className="display-italic text-3xl text-[var(--hot)]">
                        Mic unavailable
                      </p>
                      <p className="mono text-xs mt-3 text-ink-muted max-w-md">
                        {err}
                      </p>
                      <div className="mt-5">
                        <Button onClick={() => start()}>Try again</Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {state === "live" && (
                <div className="absolute inset-0 flex items-end justify-center gap-[3px] px-4 pb-6">
                  {levels.map((v, i) => (
                    <div
                      key={i}
                      className="wave-bar flex-1 bg-[var(--mod,var(--accent))]"
                      style={{
                        height: `${Math.max(2, v * 100)}%`,
                        opacity: 0.3 + v * 0.7,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* corner meta */}
              <span className="absolute top-3 left-3 label">03 · SPECTRUM</span>
              <span className="absolute top-3 right-3 label">
                {info ? `${(info.sampleRate / 1000).toFixed(1)} kHz` : "—"}
              </span>
              <span className="absolute bottom-3 left-3 label">
                FREQUENCY DOMAIN · 128 BINS
              </span>
              <span className="absolute bottom-3 right-3 label">
                PEAK {(peakHold * 100).toFixed(0)}%
              </span>
            </div>

            {/* Meter */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2 label">
                <span>Peak meter</span>
                <span className="mono">{(peak * 100).toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-card hr-t hr-b hr-l hr-r relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-[var(--mod,var(--accent))] transition-[width] duration-75"
                  style={{ width: `${peak * 100}%` }}
                />
                <div
                  className="absolute inset-y-0 w-[2px] bg-ink"
                  style={{ left: `${peakHold * 100}%` }}
                  aria-label="peak hold"
                />
              </div>
            </div>

            {state === "live" && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {recState !== "recording" ? (
                  <Button onClick={record}>
                    <span className="inline-block w-2 h-2 rounded-full bg-[var(--hot)] mr-1" />
                    Record 5s sample
                  </Button>
                ) : (
                  <Button variant="danger" onClick={stopRec}>
                    ■ Stop ({(recMs / 1000).toFixed(1)}s)
                  </Button>
                )}
                {recUrl && (
                  <audio controls src={recUrl} className="h-9">
                    Your browser cannot play the recording.
                  </audio>
                )}
                <Button variant="ghost" onClick={stopAll}>
                  Stop mic
                </Button>
                {devices.length > 1 && (
                  <select
                    value={activeId || ""}
                    onChange={(e) => start(e.target.value)}
                    className="bg-transparent mono text-xs hr-b hr-t hr-l hr-r px-3 py-2"
                  >
                    {devices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Microphone ${i + 1}`}
                      </option>
                    ))}
                  </select>
                )}
                <Button href="/headphones">Next module →</Button>
              </div>
            )}
          </div>

          {/* Info */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="label mb-3">Capture specs</div>
            <div className="space-y-1">
              <Spec label="Source" value={info?.label ?? "—"} />
              <Spec
                label="Sample rate"
                value={info ? `${info.sampleRate.toLocaleString()} Hz` : "—"}
                highlight={!!info}
              />
              <Spec
                label="Channels"
                value={
                  info
                    ? info.channelCount === 1
                      ? "1 · mono"
                      : info.channelCount === 2
                        ? "2 · stereo"
                        : `${info.channelCount}`
                    : "—"
                }
              />
              <Spec
                label="Latency"
                value={
                  info?.latency != null ? `${(info.latency * 1000).toFixed(1)} ms` : "—"
                }
              />
              <Spec
                label="Echo cancel"
                value={yesNo(info?.echoCancellation)}
              />
              <Spec
                label="Noise suppress"
                value={yesNo(info?.noiseSuppression)}
              />
              <Spec label="Auto gain" value={yesNo(info?.autoGainControl)} />
              <Spec
                label="Signal"
                value={
                  detected ? (
                    <span className="text-[var(--live)]">✓ audio detected</span>
                  ) : (
                    "waiting…"
                  )
                }
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function yesNo(b: boolean | undefined) {
  if (b === undefined) return "—";
  return b ? "on" : "off";
}

function errMsg(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}
