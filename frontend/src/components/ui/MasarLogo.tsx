"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";

export type MasarLogoSize = "sm" | "md" | "lg";

export interface MasarLogoProps {
  readonly size?: MasarLogoSize;
  readonly className?: string;
}

const SIZE_PX: Record<MasarLogoSize, number> = {
  sm: 28,
  md: 36,
  lg: 44,
};

export function MasarLogo({ size = "md", className }: MasarLogoProps) {
  const uid = useId().replace(/:/g, "");
  const px = SIZE_PX[size];

  const bgGradId = `masar-bg-${uid}`;
  const pathGradId = `masar-path-${uid}`;
  const glowGradId = `masar-glow-${uid}`;
  const borderGradId = `masar-border-${uid}`;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 ease-out group-hover:scale-105 group-hover:drop-shadow-[0_4px_12px_rgba(32,208,192,0.38)]",
        className,
      )}
    >
      <defs>
        {/* Deep Masar Navy-Teal Squircle Surface */}
        <linearGradient id={bgGradId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#071926" />
          <stop offset="60%" stopColor="#0C2638" />
          <stop offset="100%" stopColor="#0B3340" />
        </linearGradient>

        {/* Refined Masar Teal Pathway Gradient (#0D9488 -> #20D0C0 -> #38C8D8) */}
        <linearGradient
          id={pathGradId}
          x1="8"
          y1="30"
          x2="31"
          y2="11"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="52%" stopColor="#20D0C0" />
          <stop offset="100%" stopColor="#38C8D8" />
        </linearGradient>

        {/* Peak AI Spark Ambient Glow */}
        <radialGradient
          id={glowGradId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(29.5 11.5) rotate(90) scale(11)"
        >
          <stop offset="0%" stopColor="#38C8D8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#20D0C0" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#20D0C0" stopOpacity="0" />
        </radialGradient>

        {/* Subtle Luminous Squircle Rim */}
        <linearGradient
          id={borderGradId}
          x1="4"
          y1="2"
          x2="36"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38C8D8" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#20D0C0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0D9488" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Rounded Squircle Base */}
      <rect
        x="1.25"
        y="1.25"
        width="37.5"
        height="37.5"
        rx="11"
        fill={`url(#${bgGradId})`}
        stroke={`url(#${borderGradId})`}
        strokeWidth="1.25"
      />

      {/* Ambient Glow Behind Destination Star */}
      <circle cx="29.5" cy="11.5" r="10.5" fill={`url(#${glowGradId})`} />

      {/* Subtle Secondary Depth Ribbon */}
      <path
        d="M9 29.5C11.4 22.8 13.1 17 15.6 17C18 17 18.7 25.2 21.3 25.2C23.8 25.2 26 19.6 28.8 13.6"
        stroke="#20D0C0"
        strokeOpacity="0.24"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ascending Curved Academic Pathway Forming Stylized "M" */}
      <path
        d="M9 29.5C11.4 22.8 13.1 17 15.6 17C18 17 18.7 25.2 21.3 25.2C23.8 25.2 26 19.6 28.8 13.6"
        stroke={`url(#${pathGradId})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Origin Milestone Dot */}
      <circle cx="9" cy="29.5" r="1.9" fill="#0D9488" stroke="#E8F4F8" strokeWidth="0.9" />

      {/* AI Spark / Compass Star at Destination Peak */}
      <path
        d="M29.8 6.4L30.95 9.85L34.4 11L30.95 12.15L29.8 15.6L28.65 12.15L25.2 11L28.65 9.85L29.8 6.4Z"
        fill="#E8F4F8"
      />
      <circle cx="29.8" cy="11" r="1.35" fill="#38C8D8" />
    </svg>
  );
}
