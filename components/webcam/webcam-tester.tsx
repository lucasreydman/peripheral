"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Spec } from "@/components/ui";

type CamInfo = {
  label: string;
  width: number;
  height: number;
  frameRate: number;
  aspect: string;
  deviceId?: string;
  facing?: string;
};

export function WebcamTester() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameCountRef = useRef(0);
  const lastFpsRef = useRef(performance.now());

  const [state, setState] = useState<"idle" | "requesting" | "live" | "error">("idle");
  const [info, setInfo] = useState<CamInfo | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>();
  const [fps, setFps] = useState(0);
  const [snap, setSnap] = useState<string | null>(null);
  const [mirror, setMirror] = useState(true);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setState("idle");
    setInfo(null);
  };

  const start = async (deviceId?: string) => {
    setErr(null);
    setState("requesting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play();
      }
      const track = s.getVideoTracks()[0];
      const settings = track.getSettings();
      const w = settings.width ?? 0;
      const h = settings.height ?? 0;
      setInfo({
        label: track.label || "Default camera",
        width: w,
        height: h,
        frameRate: Math.round(settings.frameRate ?? 0),
        aspect: gcdRatio(w, h),
        deviceId: settings.deviceId,
        facing: settings.facingMode,
      });
      setActiveId(settings.deviceId);
      setState("live");

      // Refresh device list with labels now that permission granted
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((d) => d.kind === "videoinput"));
    } catch (e) {
      setState("error");
      setErr(errMsg(e));
    }
  };

  // Enumerate devices on mount (labels may be blank until permission granted)
  useEffect(() => {
    navigator.mediaDevices
      ?.enumerateDevices()
      .then((list) =>
        setDevices(list.filter((d) => d.kind === "videoinput"))
      )
      .catch(() => {});
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FPS sampling via requestVideoFrameCallback when available, else rAF
  useEffect(() => {
    if (state !== "live") return;
    const video = videoRef.current as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };
    if (!video) return;

    let cancelled = false;
    let rafId = 0;

    const tickRAF = () => {
      if (cancelled) return;
      frameCountRef.current++;
      const now = performance.now();
      const dt = now - lastFpsRef.current;
      if (dt >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / dt));
        frameCountRef.current = 0;
        lastFpsRef.current = now;
      }
      rafId = requestAnimationFrame(tickRAF);
    };

    if (video.requestVideoFrameCallback) {
      const loop = () => {
        if (cancelled) return;
        frameCountRef.current++;
        const now = performance.now();
        const dt = now - lastFpsRef.current;
        if (dt >= 1000) {
          setFps(Math.round((frameCountRef.current * 1000) / dt));
          frameCountRef.current = 0;
          lastFpsRef.current = now;
        }
        video.requestVideoFrameCallback!(loop);
      };
      video.requestVideoFrameCallback(loop);
    } else {
      rafId = requestAnimationFrame(tickRAF);
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [state]);

  const takeSnapshot = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !info) return;
    canvas.width = info.width || video.videoWidth;
    canvas.height = info.height || video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    if (mirror) {
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    if (mirror) ctx.restore();
    setSnap(canvas.toDataURL("image/png"));
  };

  return (
    <>
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10 grid grid-cols-12 gap-6">
          {/* Video panel */}
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-baseline justify-between mb-3">
              <div className="flex items-baseline gap-4">
                <span className="label">§ Preview</span>
                <h2 className="display text-2xl">Live video feed.</h2>
              </div>
              <span className="label">
                {state === "live" ? (
                  <>
                    <span className="live-dot mr-2" />
                    RECORDING {info?.width}×{info?.height} @ {fps} fps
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
              style={{ aspectRatio: "16 / 9" }}
              className="relative w-full bg-card border border-[var(--line-strong)] overflow-hidden"
            >
              <video
                ref={videoRef}
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-contain"
                style={{ transform: mirror ? "scaleX(-1)" : undefined }}
              />
              {state !== "live" && (
                <div className="absolute inset-0 flex items-center justify-center text-center p-6">
                  {state === "idle" && (
                    <div>
                      <p className="display-italic text-3xl md:text-5xl">
                        Grant camera access.
                      </p>
                      <p className="text-ink-muted mt-3 max-w-md mx-auto">
                        DeskVitals only uses the feed in this browser tab — no
                        server is contacted.
                      </p>
                      <div className="mt-5 flex justify-center gap-2">
                        <Button onClick={() => start()}>Start camera</Button>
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
                        Camera unavailable
                      </p>
                      <p className="mono text-xs mt-3 text-ink-muted max-w-md">
                        {err}
                      </p>
                      <div className="mt-5 flex justify-center gap-2">
                        <Button onClick={() => start()}>Try again</Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {state === "live" && (
                <>
                  {/* overlay corners */}
                  <span className="absolute top-3 left-3 label">01</span>
                  <span className="absolute top-3 right-3 label">
                    {info?.aspect}
                  </span>
                  <span className="absolute bottom-3 left-3 label">
                    {info?.label}
                  </span>
                  <span className="absolute bottom-3 right-3 label">
                    ● {fps} fps
                  </span>
                </>
              )}
            </div>
            {state === "live" && (
              <div className="mt-3 flex flex-wrap gap-2 items-center">
                <Button onClick={takeSnapshot}>Take snapshot</Button>
                <Button
                  variant="ghost"
                  onClick={() => setMirror((m) => !m)}
                >
                  {mirror ? "Un-mirror" : "Mirror"}
                </Button>
                <Button variant="ghost" onClick={stop}>
                  Stop
                </Button>
                {devices.length > 1 && (
                  <select
                    value={activeId || ""}
                    onChange={(e) => start(e.target.value)}
                    className="bg-transparent mono text-xs hr-b hr-t hr-l hr-r px-3 py-2"
                  >
                    {devices.map((d, i) => (
                      <option key={d.deviceId || i} value={d.deviceId}>
                        {d.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                )}
                <Button href="/microphone">Next module →</Button>
              </div>
            )}
          </div>

          {/* Info panel */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="label mb-3">Capture specs</div>
            <div className="space-y-1">
              <Spec label="Source" value={info?.label ?? "—"} />
              <Spec
                label="Resolution"
                value={info ? `${info.width} × ${info.height}` : "—"}
                highlight={!!info}
              />
              <Spec
                label="Megapixels"
                value={
                  info
                    ? `${((info.width * info.height) / 1e6).toFixed(2)} MP`
                    : "—"
                }
              />
              <Spec label="Aspect" value={info?.aspect ?? "—"} />
              <Spec
                label="Advertised FPS"
                value={info ? `${info.frameRate} fps` : "—"}
              />
              <Spec
                label="Measured FPS"
                value={state === "live" ? `${fps} fps` : "—"}
                highlight={state === "live"}
              />
              <Spec label="Facing" value={info?.facing ?? "—"} />
              <Spec label="Devices" value={`${devices.length} found`} />
            </div>

            {snap && (
              <div className="mt-8">
                <div className="label mb-2">Latest snapshot</div>
                <a href={snap} download="deskvitals-snapshot.png">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={snap}
                    alt="Snapshot"
                    className="w-full border border-[var(--line-strong)]"
                  />
                  <p className="label mt-2 ink-link">↓ Download PNG</p>
                </a>
              </div>
            )}
          </aside>
        </div>
      </section>
      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}

function gcdRatio(w: number, h: number) {
  if (!w || !h) return "—";
  const g = gcd(w, h);
  return `${w / g}:${h / g}`;
}
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function errMsg(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}
