"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  mainRows,
  navCluster,
  arrowCluster,
  numpad,
  allCodes,
  type Key,
} from "@/lib/keyboard-layout";
import { Button, Spec } from "@/components/ui";

type LogEntry = {
  i: number;
  code: string;
  key: string;
  t: number;
};

const ALL = allCodes();

export function KeyboardTester() {
  const [active, setActive] = useState<Set<string>>(new Set());
  const [hit, setHit] = useState<Set<string>>(new Set());
  const [log, setLog] = useState<LogEntry[]>([]);
  const [count, setCount] = useState(0);
  const [layout, setLayout] = useState<string>("—");
  const counter = useRef(0);

  useEffect(() => {
    const n = navigator as Navigator & {
      keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> };
    };
    n.keyboard
      ?.getLayoutMap?.()
      ?.then((m) => {
        const a = m.get("KeyA");
        const q = m.get("KeyQ");
        if (a === "q" || q === "a") setLayout("AZERTY");
        else if (q === "q") setLayout("QWERTY");
        else setLayout("Custom");
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      e.preventDefault();
      setActive((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      setHit((prev) => {
        if (prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      counter.current++;
      setCount(counter.current);
      setLog((prev) =>
        [
          {
            i: counter.current,
            code: e.code,
            key: e.key,
            t: performance.now(),
          },
          ...prev,
        ].slice(0, 25)
      );
    };
    const onUp = (e: KeyboardEvent) => {
      setActive((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };
    const onBlur = () => setActive(new Set());
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const reset = () => {
    setActive(new Set());
    setHit(new Set());
    setLog([]);
    counter.current = 0;
    setCount(0);
  };

  const coverage = useMemo(() => {
    const pct = Math.round((hit.size / ALL.length) * 100);
    return { pct, hit: hit.size, total: ALL.length };
  }, [hit]);

  return (
    <>
      {/* Keyboard */}
      <section className="hr-b bg-paper-grid">
        <div className="max-w-[1360px] mx-auto px-3 md:px-8 py-10 overflow-x-auto">
          <div className="min-w-[960px] flex flex-col items-center gap-6">
            {/* Function + typewriter layout */}
            <div className="inline-flex flex-col gap-1.5">
              {mainRows.map((row, ri) => (
                <Row key={ri} row={row} active={active} hit={hit} />
              ))}
            </div>
            {/* Clusters below */}
            <div className="flex gap-4 items-end mt-2">
              {/* Nav cluster */}
              <div className="inline-flex flex-col gap-1.5">
                <Row row={navCluster[0]} active={active} hit={hit} />
                <Row row={navCluster[1]} active={active} hit={hit} />
                <Row row={navCluster[2]} active={active} hit={hit} />
              </div>
              {/* Arrow cluster */}
              <div className="inline-flex flex-col gap-1.5 ml-4">
                <Row
                  row={arrowCluster[0]}
                  active={active}
                  hit={hit}
                  leftPad={1}
                />
                <Row row={arrowCluster[1]} active={active} hit={hit} />
              </div>
              {/* Numpad */}
              <div className="inline-flex flex-col gap-1.5 ml-4">
                {numpad.map((row, ri) => (
                  <Row key={ri} row={row} active={active} hit={hit} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats + Log */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10 grid grid-cols-12 gap-8">
          {/* Coverage bar */}
          <div className="col-span-12 md:col-span-5">
            <div className="flex items-baseline justify-between mb-3">
              <span className="label">Coverage</span>
              <span className="mono text-sm tabular-nums">
                {coverage.hit}/{coverage.total} · {coverage.pct}%
              </span>
            </div>
            <div className="h-3 bg-card hr-t hr-b hr-l hr-r relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-300"
                style={{ width: `${coverage.pct}%` }}
              />
            </div>

            <div className="mt-8 space-y-1">
              <Spec label="Layout" value={layout} />
              <Spec
                label="Keys held"
                value={active.size > 0 ? [...active].join(" + ") : "—"}
                highlight={active.size > 0}
              />
              <Spec label="Total events" value={count} />
              <Spec
                label="Status"
                value={
                  coverage.pct === 100 ? (
                    <span className="text-[var(--live)]">✓ All keys verified</span>
                  ) : (
                    `${ALL.length - hit.size} keys pending`
                  )
                }
              />
            </div>

            <div className="mt-8 flex gap-2">
              <Button variant="ghost" onClick={reset}>
                Reset pass
              </Button>
              <Button href="/mouse">Next module →</Button>
            </div>
          </div>

          {/* Event log */}
          <div className="col-span-12 md:col-span-7">
            <div className="flex items-baseline justify-between mb-3">
              <span className="label">Event log</span>
              <span className="mono text-xs text-ink-muted">
                latest 25 · newest first
              </span>
            </div>
            <div className="hr-t">
              <div className="grid grid-cols-12 label py-2 hr-b">
                <div className="col-span-1">#</div>
                <div className="col-span-4">code</div>
                <div className="col-span-3">key</div>
                <div className="col-span-4 text-right">t (ms)</div>
              </div>
              {log.length === 0 && (
                <div className="py-10 text-center text-ink-muted label">
                  Press any key to begin …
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
                  <div className="col-span-4">{e.code}</div>
                  <div className="col-span-3 text-accent">
                    {JSON.stringify(e.key)}
                  </div>
                  <div className="col-span-4 text-right text-ink-muted">
                    {e.t.toFixed(1)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Row({
  row,
  active,
  hit,
  leftPad = 0,
}: {
  row: Key[];
  active: Set<string>;
  hit: Set<string>;
  leftPad?: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {leftPad > 0 && <Cell u={leftPad} spacer />}
      {row.map((k, i) => {
        if (!k.code)
          return <Cell key={i} u={k.u ?? 1} spacer />;
        const isActive = active.has(k.code);
        const isHit = hit.has(k.code);
        return (
          <button
            key={k.code + i}
            data-active={isActive}
            data-hit={isHit && !isActive}
            className="keycap relative text-xs md:text-sm"
            style={{
              height: "46px",
              width: `${(k.u ?? 1) * 46}px`,
              minWidth: `${(k.u ?? 1) * 46}px`,
            }}
            onClick={() => {
              /* click as fallback — cannot fire keydown */
            }}
            tabIndex={-1}
          >
            <span className="absolute top-1 left-1.5 mono text-[9px] text-ink-muted pointer-events-none">
              {k.sub}
            </span>
            <span className="block leading-none">{k.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Cell({ u = 1, spacer }: { u?: number; spacer?: boolean }) {
  return (
    <div
      style={{
        width: `${u * 46}px`,
        minWidth: `${u * 46}px`,
        height: "46px",
      }}
      className={spacer ? "" : ""}
    />
  );
}
