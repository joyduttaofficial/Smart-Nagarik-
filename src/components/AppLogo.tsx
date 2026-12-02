import React from "react";

export const PERMANENT_SYSTEM_LOGO = "/smart-nagorik-logo.svg";

interface AppLogoProps {
  iconName?: string;
  logoUrl?: string;
  usePermanent?: boolean;
  className?: string;
}

export default function AppLogo({
  logoUrl,
  usePermanent = true,
  className = "w-full h-full"
}: AppLogoProps) {
  const customSrc = logoUrl && logoUrl.trim().length > 0 ? logoUrl.trim() : "";
  const activeSrc = !usePermanent && customSrc ? customSrc : PERMANENT_SYSTEM_LOGO;

  return (
    <img
      src={activeSrc}
      alt="Smart Nagorik Bangladesh Official Logo"
      className={`${className} object-contain select-none`}
      referrerPolicy="no-referrer"
      onError={(e) => {
        const img = e.target as HTMLImageElement;
        if (!img.src.endsWith(PERMANENT_SYSTEM_LOGO)) {
          img.src = PERMANENT_SYSTEM_LOGO;
        }
      }}
    />
  );
}
