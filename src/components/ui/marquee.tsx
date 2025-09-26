import * as React from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  pauseOnHover?: boolean;
  direction?: "left" | "right";
  speed?: number; // seconds per loop
}

export function Marquee({
  children,
  pauseOnHover = false,
  direction = "left",
  speed = 30,
  className,
  ...props
}: MarqueeProps) {
  return (
    <div
      className={cn("w-full overflow-hidden z-10", className)}
      {...props}
    >
      <div className="relative flex w-full overflow-hidden">
        <div
          className={cn(
            "flex w-max animate-marquee",
            pauseOnHover && "hover:[animation-play-state:paused]"
          )}
          style={{
            animationDuration: `${speed}s`,
            animationDirection: direction === "right" ? ("reverse" as const) : ("normal" as const),
          }}
        >
          {children}
          {children}
        </div>
      </div>
    </div>
  );
}