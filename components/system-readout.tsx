"use client";

import { useEffect, useState } from "react";

type Info = {
  ua: string;
  platform: string;
  languages: string;
  devicePixelRatio: string;
  screen: string;
  timezone: string;
  cores: string;
  memory: string;
  online: boolean;
  connection: string;
};

export function SystemReadout() {
  const [info, setInfo] = useState<Info | null>(null);
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const n = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; downlink?: number };
      userAgentData?: { platform?: string };
    };
    const ua = n.userAgent || "Unknown";
    const browser = (() => {
      if (/firefox/i.test(ua)) return "Firefox";
      if (/edg\//i.test(ua)) return "Edge";
      if (/chrome/i.test(ua)) return "Chrome";
      if (/safari/i.test(ua)) return "Safari";
      return "Browser";
    })();
    const conn = n.connection;
    setInfo({
      ua: browser,
      platform: n.userAgentData?.platform || n.platform || "—",
      languages: (n.languages || [n.language || "en"]).slice(0, 2).join(", "),
      devicePixelRatio: `${window.devicePixelRatio}×`,
      screen: `${window.screen.width}×${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      cores: n.hardwareConcurrency ? `${n.hardwareConcurrency}` : "—",
      memory: n.deviceMemory ? `${n.deviceMemory} GB` : "—",
      online: n.onLine,
      connection: conn?.effectiveType ? conn.effectiveType.toUpperCase() : "—",
    });

    const t = () => {
      const d = new Date();
      setNow(
        d.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    t();
    const id = setInterval(t, 1000);
    return () => clearInterval(id);
  }, []);

  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="flex items-baseline justify-between gap-3 py-1.5 hr-b last:border-b-0">
      <span className="label">{k}</span>
      <span className="mono text-xs tabular-nums text-ink-2 truncate text-right">
        {v}
      </span>
    </div>
  );

  if (!info) {
    return (
      <div className="label">
        <span className="idle-dot mr-2" /> Detecting system…
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <div className="label">
          <span className="live-dot mr-2" />
          Live readout
        </div>
        <div className="mono text-xs tabular-nums">{now}</div>
      </div>
      <Row k="Agent" v={info.ua} />
      <Row k="Platform" v={info.platform} />
      <Row k="Screen" v={info.screen} />
      <Row k="Pixel ratio" v={info.devicePixelRatio} />
      <Row k="Cores" v={info.cores} />
      <Row k="Memory" v={info.memory} />
      <Row k="Locale" v={info.languages} />
      <Row k="Zone" v={info.timezone} />
      <Row k="Network" v={info.online ? info.connection : "offline"} />
    </div>
  );
}
