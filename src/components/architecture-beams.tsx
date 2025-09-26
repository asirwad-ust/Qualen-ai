"use client";

import React, { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Database, Server, Cloud, Lock, Layers3, LineChart } from "lucide-react";

// Lightweight AnimatedBeam implementation
type BeamProps = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  fromRef: React.RefObject<HTMLDivElement | null>;
  toRef: React.RefObject<HTMLDivElement | null>;
  curvature?: number; // +/- pixels applied vertically to curve
  endYOffset?: number; // fine tune end Y offset
  reverse?: boolean; // reverse dash animation
  color?: string; // tailwind-compatible color string
  strokeWidth?: number; // beam thickness
  dashed?: boolean; // dashed vs solid beam
};

const AnimatedBeam: React.FC<BeamProps> = ({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  endYOffset = 0,
  reverse = false,
  color = "#7c3aed", // violet-600
  strokeWidth = 2.5,
  dashed = true,
}) => {
  const [path, setPath] = useState<string>("");
  const id = useId();

  const update = () => {
    const container = containerRef.current;
    const fromEl = fromRef.current;
    const toEl = toRef.current;
    if (!container || !fromEl || !toEl) return;

    const cRect = container.getBoundingClientRect();
    const fRect = fromEl.getBoundingClientRect();
    const tRect = toEl.getBoundingClientRect();

    const start = {
      x: fRect.left - cRect.left + fRect.width / 2,
      y: fRect.top - cRect.top + fRect.height / 2,
    };
    const end = {
      x: tRect.left - cRect.left + tRect.width / 2,
      y: tRect.top - cRect.top + tRect.height / 2 + endYOffset,
    };

    // Bezier control points for a smooth arc
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const cx1 = start.x + dx * 0.25;
    const cy1 = start.y + dy * 0.25 + curvature;
    const cx2 = start.x + dx * 0.75;
    const cy2 = start.y + dy * 0.75 - curvature;

    const d = `M ${start.x} ${start.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${end.x} ${end.y}`;
    setPath(d);
  };

  useEffect(() => {
    update();
    const ro = new ResizeObserver(() => update());
    const container = containerRef.current;
    const fromEl = fromRef.current;
    const toEl = toRef.current;
    if (container) ro.observe(container);
    if (fromEl) ro.observe(fromEl);
    if (toEl) ro.observe(toEl);

    const onScroll = () => update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, fromRef, toRef, curvature, endYOffset]);

  const dashClass = useMemo(
    () => (reverse ? "animate-[dash_2.5s_linear_infinite_reverse]" : "animate-[dash_2.5s_linear_infinite]"),
    [reverse],
  );

  return (
    <svg className="pointer-events-none absolute inset-0 outline-none z-20" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`beam-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="20%" stopColor={color} stopOpacity=".35" />
          <stop offset="50%" stopColor={color} stopOpacity=".75" />
          <stop offset="80%" stopColor={color} stopOpacity=".35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={path}
        stroke={`url(#beam-${id})`}
        strokeWidth={strokeWidth}
        fill="none"
        className={cn(
          dashed ? "[stroke-dasharray:6_10] drop-shadow-[0_0_8px_rgba(124,58,237,0.35)]" : "drop-shadow-[0_0_8px_rgba(124,58,237,0.35)]",
          dashed ? dashClass : undefined,
        )}
      />
      <style>{`
        @keyframes dash { to { stroke-dashoffset: -64; } }
      `}</style>
    </svg>
  );
};

const Circle = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode; label?: string }>(
  ({ className, children, label }, ref) => {
    return (
      <div className="flex flex-col items-center gap-2">
        <div
          ref={ref}
          className={cn(
            "z-10 flex size-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm",
            "dark:bg-secondary/20 backdrop-blur",
            className,
          )}
        >
          {children}
        </div>
        {label ? <span className="text-[11px] text-muted-foreground">{label}</span> : null}
      </div>
    );
  },
);
Circle.displayName = "Circle";

export const ArchitectureBeams: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const dbRef = useRef<HTMLDivElement>(null);
  const srvRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);
  const secRef = useRef<HTMLDivElement>(null);
  const pipeRef = useRef<HTMLDivElement>(null);
  const obsRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="relative flex h-[360px] w-full items-center justify-center overflow-hidden outline-none py-4">
      {/* grid of nodes */}
      <div className="flex size-full max-w-3xl flex-col items-center justify-center gap-8">
        <div className="flex flex-row items-center justify-between w-full">
          <Circle ref={dbRef} label="BigQuery">
            <Database className="h-5 w-5" />
          </Circle>
          <Circle ref={cloudRef} label="VPC + IAM">
            <Cloud className="h-5 w-5" />
          </Circle>
        </div>
        <div className="flex flex-row items-center justify-between w-full">
          <Circle ref={srvRef} label="Autoscaling">
            <Server className="h-5 w-5" />
          </Circle>
          <Circle ref={coreRef} className="size-16 bg-primary text-primary-foreground" label="Qualen Core">
            <span className="text-base font-semibold">Q</span>
          </Circle>
          <Circle ref={secRef} label="Security">
            <Lock className="h-5 w-5" />
          </Circle>
        </div>
        <div className="flex flex-row items-center justify-between w-full">
          <Circle ref={pipeRef} label="Pipelines">
            <Layers3 className="h-5 w-5" />
          </Circle>
          <Circle ref={obsRef} label="Observability">
            <LineChart className="h-5 w-5" />
          </Circle>
        </div>
      </div>

      {/* beams toward core */}
      <AnimatedBeam containerRef={containerRef} fromRef={dbRef} toRef={coreRef} curvature={-30} endYOffset={0} color="#0284c7" />
      <AnimatedBeam containerRef={containerRef} fromRef={srvRef} toRef={coreRef} curvature={-8} color="#0d9488" />
      <AnimatedBeam containerRef={containerRef} fromRef={pipeRef} toRef={coreRef} curvature={30} endYOffset={0} color="#d97706" />
      <AnimatedBeam containerRef={containerRef} fromRef={cloudRef} toRef={coreRef} curvature={-30} endYOffset={0} reverse color="#4f46e5" />
      {/* Security → Qualen Core (match style with other beams) */}
      <AnimatedBeam containerRef={containerRef} fromRef={secRef} toRef={coreRef} curvature={-8} color="#e11d48" />
      <AnimatedBeam containerRef={containerRef} fromRef={obsRef} toRef={coreRef} curvature={30} endYOffset={0} reverse color="#10b981" />
    </div>
  );
};

export default ArchitectureBeams;