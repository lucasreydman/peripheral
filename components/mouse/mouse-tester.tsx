"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Spec } from "@/components/ui";

type BtnCount = { left: number; right: number; middle: number; back: number; forward: number };
const EMPTY_COUNTS: BtnCount = { left: 0, right: 0, middle: 0, back: 0, forward: 0 };

type Click = { x: number; y: number; t: number; btn: keyof BtnCount };
type LogEvent = { i: number; t: number; kind: string; meta: string };

export function MouseTester() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<BtnCount>({ ...EMPTY_COUNTS });
  const [pos, setPos] = useState({ x: 0, y: 0, dx: 0, dy: 0 });
  const [scroll, setScroll] = useState({ up: 0, down: 0, dx: 0, dy: 0 });
  const [cps, setCps] = useState(0);
  const [pollRate, setPollRate] = useState(0);
  const [doubleClickMs, setDoubleClickMs] = useState<number | null>(null);
  const [log, setLog] = useState<LogEvent[]>([]);
  const [inside, setInside] = useState(false);

  const clickTimesRef = useRef<number[]>([]);
  const moveTimesRef = useRef<number[]>([]);
  const lastClickRef = useRef<number | null>(null);
  const trailRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const clicksRef = useRef<Click[]>([]);
  const lastMoveRef = useRef({ x: 0, y: 0 });
  const logIdx = useRef(0);

  const pushLog = (kind: string, meta: string) => {
    logIdx.current++;
    setLog((l) =>
      [
        { i: logIdx.current, t: performance.now(), kind, meta },
        ...l,
      ].slice(0, 30)
    );
  };

  // Canvas draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    if (!canvas || !area) return;

    const ctx = canvas.getContext("2d")!;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#2b2dff";
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#0e0e10";
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim() || "#f2efe8";

    let raf = 0;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = area.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = rect.width + "px";
        canvas.style.height = rect.height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Crosshair grid
      ctx.strokeStyle = ink + "14";
      ctx.lineWidth = 1;
      const step = 40;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(Math.floor(x) + 0.5, 0);
        ctx.lineTo(Math.floor(x) + 0.5, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, Math.floor(y) + 0.5);
        ctx.lineTo(w, Math.floor(y) + 0.5);
      }
      ctx.stroke();

      // Trail
      const now = performance.now();
      trailRef.current = trailRef.current.filter((p) => now - p.t < 1200);
      const trail = trailRef.current;
      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const a = 1 - (now - p1.t) / 1200;
          ctx.strokeStyle = accent + Math.floor(a * 255).toString(16).padStart(2, "0");
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Clicks
      clicksRef.current = clicksRef.current.filter((c) => now - c.t < 1600);
      for (const c of clicksRef.current) {
        const age = (now - c.t) / 1600;
        const r = 8 + age * 34;
        ctx.strokeStyle = accent + Math.floor((1 - age) * 255).toString(16).padStart(2, "0");
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        ctx.stroke();
        if (age < 0.25) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cursor reticle
      if (inside) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        const { x, y } = lastMoveRef.current;
        ctx.beginPath();
        ctx.moveTo(x - 10, y);
        ctx.lineTo(x + 10, y);
        ctx.moveTo(x, y - 10);
        ctx.lineTo(x, y + 10);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // void unused
      void paper;

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [inside]);

  // CPS + polling timer
  useEffect(() => {
    const id = setInterval(() => {
      const now = performance.now();
      clickTimesRef.current = clickTimesRef.current.filter((t) => now - t < 1000);
      moveTimesRef.current = moveTimesRef.current.filter((t) => now - t < 1000);
      setCps(clickTimesRef.current.length);
      setPollRate(moveTimesRef.current.length);
    }, 200);
    return () => clearInterval(id);
  }, []);

  const btnName = (b: number): keyof BtnCount | null => {
    switch (b) {
      case 0: return "left";
      case 1: return "middle";
      case 2: return "right";
      case 3: return "back";
      case 4: return "forward";
      default: return null;
    }
  };

  const onPointer = (e: React.PointerEvent) => {
    const area = areaRef.current;
    if (!area) return;
    const r = area.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    lastMoveRef.current = { x, y };
    trailRef.current.push({ x, y, t: performance.now() });
    if (trailRef.current.length > 400) trailRef.current.shift();
    moveTimesRef.current.push(performance.now());
    setPos((p) => ({
      x: Math.round(x),
      y: Math.round(y),
      dx: e.movementX,
      dy: e.movementY,
    }));
  };

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const name = btnName(e.button);
    if (!name) return;
    const r = areaRef.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    clicksRef.current.push({ x, y, t: performance.now(), btn: name });
    clickTimesRef.current.push(performance.now());
    setCounts((c) => ({ ...c, [name]: c[name] + 1 }));
    // Double-click detection
    const now = performance.now();
    if (lastClickRef.current && name === "left") {
      const dt = now - lastClickRef.current;
      if (dt < 600) setDoubleClickMs(Math.round(dt));
    }
    if (name === "left") lastClickRef.current = now;
    pushLog("click", `${name}  (${Math.round(x)},${Math.round(y)})`);
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const dy = e.deltaY;
    const dx = e.deltaX;
    setScroll((s) => ({
      up: s.up + (dy < 0 ? 1 : 0),
      down: s.down + (dy > 0 ? 1 : 0),
      dx: s.dx + Math.abs(dx),
      dy: s.dy + Math.abs(dy),
    }));
    pushLog("wheel", `dy ${dy.toFixed(1)}  dx ${dx.toFixed(1)}`);
  };

  const reset = () => {
    setCounts({ ...EMPTY_COUNTS });
    setScroll({ up: 0, down: 0, dx: 0, dy: 0 });
    setDoubleClickMs(null);
    setLog([]);
    logIdx.current = 0;
    trailRef.current = [];
    clicksRef.current = [];
    lastClickRef.current = null;
  };

  const Btn = ({ name, keyLabel }: { name: keyof BtnCount; keyLabel: string }) => (
    <div
      className={`hr-l px-5 py-4 min-w-[120px] transition-colors ${
        counts[name] > 0 ? "bg-accent/10" : ""
      }`}
    >
      <div className="label">{keyLabel}</div>
      <div className="mono text-3xl mt-2 tabular-nums">
        {counts[name].toString().padStart(3, "0")}
      </div>
      <div className="label mt-2">
        {counts[name] > 0 ? (
          <span className="text-[var(--live)]">✓ hit</span>
        ) : (
          "pending"
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Interactive canvas panel */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10 grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-baseline justify-between mb-3">
              <div className="flex items-baseline gap-4">
                <span className="label">§ Test field</span>
                <h2 className="display text-2xl">
                  Move, click, scroll — everything gets plotted.
                </h2>
              </div>
              <span className="mono text-xs text-ink-muted">
                {pos.x}, {pos.y} · Δ {pos.dx}, {pos.dy}
              </span>
            </div>
            <div
              ref={areaRef}
              onPointerMove={onPointer}
              onPointerEnter={() => setInside(true)}
              onPointerLeave={() => setInside(false)}
              onMouseDown={onMouseDown}
              onContextMenu={(e) => e.preventDefault()}
              onWheel={onWheel}
              style={{ height: 480 }}
              className="relative w-full border border-[var(--line-strong)] bg-card overflow-hidden touch-none select-none cursor-none"
            >
              <canvas ref={canvasRef} className="block w-full h-full" />
              {!inside && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="display-italic text-3xl md:text-4xl text-ink-muted">
                    Move your cursor in here.
                  </p>
                </div>
              )}
              {/* corner labels */}
              <span className="absolute top-2 left-2 label pointer-events-none">
                TEST FIELD · 01
              </span>
              <span className="absolute top-2 right-2 label pointer-events-none">
                POLL {pollRate} Hz · CPS {cps}
              </span>
              <span className="absolute bottom-2 left-2 label pointer-events-none">
                RIGHT-CLICK DISABLED
              </span>
              <span className="absolute bottom-2 right-2 label pointer-events-none">
                ◦ LIVE
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={reset}>
                Reset field
              </Button>
              <Button href="/webcam">Next module →</Button>
            </div>
          </div>

          {/* Side panel */}
          <aside className="col-span-12 lg:col-span-4 flex flex-col gap-8">
            <div>
              <div className="label mb-3">Stats</div>
              <div className="space-y-1">
                <Spec label="Polling rate" value={`${pollRate} Hz (sampled)`} highlight />
                <Spec label="Click rate" value={`${cps} cps`} highlight={cps > 0} />
                <Spec
                  label="Double-click Δ"
                  value={
                    doubleClickMs !== null ? (
                      <>
                        {doubleClickMs} ms{" "}
                        <span
                          className={
                            doubleClickMs < 50
                              ? "text-[var(--hot)]"
                              : "text-[var(--live)]"
                          }
                        >
                          {doubleClickMs < 50 ? "· chatter?" : "· ok"}
                        </span>
                      </>
                    ) : (
                      "—"
                    )
                  }
                />
                <Spec label="Pointer" value={`${pos.x}, ${pos.y}`} />
                <Spec label="Movement Δ" value={`${pos.dx}, ${pos.dy}`} />
              </div>
            </div>

            <div>
              <div className="label mb-3">Scroll</div>
              <div className="space-y-1">
                <Spec label="↑ Up" value={scroll.up} highlight={scroll.up > 0} />
                <Spec label="↓ Down" value={scroll.down} highlight={scroll.down > 0} />
                <Spec label="Σ Δy" value={`${Math.round(scroll.dy)} px`} />
                <Spec label="Σ Δx" value={`${Math.round(scroll.dx)} px`} />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Buttons strip */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
          <div className="flex items-baseline justify-between mb-4">
            <div className="flex items-baseline gap-4">
              <span className="label">§ Buttons</span>
              <h2 className="display text-2xl">All five should land.</h2>
            </div>
            <span className="label">click / right-click / wheel-click / M4 / M5</span>
          </div>
          <div className="flex hr-t hr-b hr-r bg-card overflow-x-auto">
            <Btn name="left" keyLabel="Left · M1" />
            <Btn name="middle" keyLabel="Middle · M3" />
            <Btn name="right" keyLabel="Right · M2" />
            <Btn name="back" keyLabel="Back · M4" />
            <Btn name="forward" keyLabel="Forward · M5" />
          </div>
        </div>
      </section>

      {/* Event log */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
          <div className="flex items-baseline justify-between mb-3">
            <div className="flex items-baseline gap-4">
              <span className="label">§ Event log</span>
              <h2 className="display text-2xl">Last 30 events.</h2>
            </div>
          </div>
          <div className="hr-t">
            <div className="grid grid-cols-12 label py-2 hr-b">
              <div className="col-span-1">#</div>
              <div className="col-span-3">kind</div>
              <div className="col-span-6">meta</div>
              <div className="col-span-2 text-right">t (ms)</div>
            </div>
            {log.length === 0 && (
              <div className="py-10 text-center text-ink-muted label">
                Click or scroll inside the test field to begin …
              </div>
            )}
            {log.map((e) => (
              <div
                key={e.i}
                className="grid grid-cols-12 mono text-xs py-1.5 hr-b last:border-b-0 tabular-nums"
              >
                <div className="col-span-1 text-ink-muted">
                  {e.i.toString().padStart(3, "0")}
                </div>
                <div className="col-span-3 text-accent">{e.kind}</div>
                <div className="col-span-6">{e.meta}</div>
                <div className="col-span-2 text-right text-ink-muted">
                  {e.t.toFixed(1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
