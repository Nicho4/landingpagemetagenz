"use client";

import { useId } from "react";

export type FastenerType = "tape" | "pin" | "paperclip";

export function Fastener({ type, color }: { type: FastenerType; color: string }) {
  // Unique SVG gradient ID per instance prevents duplicate DOM IDs when multiple pins mount.
  const gradientId = useId();

  if (type === "tape") {
    return (
      <div
        aria-hidden="true"
        className="w-14 h-6"
        style={{
          background: `linear-gradient(135deg, ${color}66, ${color}33)`,
          clipPath:
            "polygon(3% 0%, 9% 22%, 3% 44%, 9% 66%, 3% 88%, 9% 100%, 91% 100%, 97% 88%, 91% 66%, 97% 44%, 91% 22%, 97% 0%)",
          boxShadow: "0 2px 5px rgba(26,32,44,0.12)",
        }}
      />
    );
  }

  if (type === "pin") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        aria-hidden="true"
        style={{ filter: "drop-shadow(0 3px 3px rgba(26,32,44,0.3))" }}
      >
        <defs>
          <radialGradient id={gradientId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="40%" stopColor={color} />
            <stop offset="100%" stopColor="#8a3d24" />
          </radialGradient>
        </defs>
        <circle cx="13" cy="13" r="9" fill={`url(#${gradientId})`} />
      </svg>
    );
  }

  return (
    <svg
      width="30"
      height="46"
      viewBox="0 0 30 46"
      className="-rotate-6"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 3px 3px rgba(26,32,44,0.2))" }}
    >
      <path
        d="M8 6C8 3 11 1 15 1C19 1 22 3 22 7L22 30C22 36 17 40 11 40C5 40 1 36 1 30L1 12"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
