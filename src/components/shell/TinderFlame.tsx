"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface TinderFlameProps {
  className?: string;
  variant?: "gradient" | "white" | "mono";
  title?: string;
}

export function TinderFlame({
  className,
  variant = "gradient",
  title = "Tinder",
}: TinderFlameProps) {
  const gradId = useId();

  const fill =
    variant === "gradient"
      ? `url(#${gradId})`
      : variant === "white"
        ? "#FFFFFF"
        : "currentColor";

  return (
    <svg
      viewBox="0 0 24 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title}
    >
      {variant === "gradient" && (
        <defs>
          <linearGradient
            id={gradId}
            x1="21"
            y1="2"
            x2="3"
            y2="26"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FD267A" />
            <stop offset="100%" stopColor="#FF6036" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M9.67 12.22c-.2-.06-.39-.18-.47-.38-.51-1.36-.34-3.17-.12-4.29.07-.35-.32-.61-.61-.4C5.47 9.35 2.4 13.06 2.4 17.54 2.4 22.76 6.72 27 12 27s9.6-4.24 9.6-9.46c0-5.48-3.82-11.12-8.28-14.37-.34-.25-.82-.02-.84.4-.11 2.57-1.15 6.84-2.81 8.65z"
        fill={fill}
      />
    </svg>
  );
}
