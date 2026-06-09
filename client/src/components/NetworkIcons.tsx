import React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  glow?: boolean;
}

export const InternetIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" : ""}`}
    {...props}
  >
    <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-3.64-5.5-6-5.5-.12 0-.23 0-.35.01a5.5 5.5 0 0 0-10.65 1.5A4.5 4.5 0 0 0 4.5 20H17.5z" />
    <path d="M12 10V6" />
    <path d="M9 6h6" />
    <circle cx="12" cy="4" r="1" fill="currentColor" />
  </svg>
);

export const RouterIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(147,51,234,0.5)]" : ""}`}
    {...props}
  >
    {/* Cisco-style circular router */}
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v6M12 15v6M3 12h6M15 12h6" />
    <path d="m8 7 4-4 4 4M16 17l-4 4-4-4M7 16l-4-4 4-4M17 8l4 4-4 4" />
  </svg>
);

export const SwitchIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" : ""}`}
    {...props}
  >
    {/* Cisco-style rectangular switch with arrows */}
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M5 10h14M19 14H5" />
    <path d="m8 7-3 3 3 3M16 17l3-3-3-3" />
    <circle cx="6" cy="15" r="0.5" fill="currentColor" />
    <circle cx="9" cy="15" r="0.5" fill="currentColor" />
    <circle cx="12" cy="15" r="0.5" fill="currentColor" />
  </svg>
);

export const ComputerIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" : ""}`}
    {...props}
  >
    <rect x="2" y="3" width="20" height="12" rx="2" />
    <path d="M12 15v4M8 19h8M2 10h20" />
  </svg>
);

export const AccessPointIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]" : ""}`}
    {...props}
  >
    <circle cx="12" cy="18" r="2" />
    <path d="M12 12v4" />
    <path d="M12 3c-4.97 0-8 4.03-8 9 0 1.5.5 3 1.5 4M12 3c4.97 0 8 4.03 8 9 0 1.5-.5 3-1.5 4" />
    <path d="M12 7c-2.76 0-4.5 2.24-4.5 5 0 .8.3 1.6.8 2.2M12 7c2.76 0 4.5 2.24 4.5 5 0 .8-.3 1.6-.8 2.2" />
  </svg>
);

export const ServerIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" : ""}`}
    {...props}
  >
    <rect x="2" y="3" width="20" height="8" rx="2" />
    <rect x="2" y="13" width="20" height="8" rx="2" />
    <path d="M6 7h.01M6 17h.01M10 7h.01M10 17h.01" />
    <path d="M14 7h4M14 17h4" />
  </svg>
);

export const PrinterIcon: React.FC<IconProps> = ({ size = 48, glow = false, className, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} ${glow ? "drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]" : ""}`}
    {...props}
  >
    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
    <path d="M8 18h8" />
  </svg>
);

export const DeviceIcon: React.FC<{ type: string; size?: number; glow?: boolean; className?: string }> = ({
  type,
  size = 48,
  glow = false,
  className,
}) => {
  switch (type.toLowerCase()) {
    case "internet":
      return <InternetIcon size={size} glow={glow} className={className} />;
    case "router":
      return <RouterIcon size={size} glow={glow} className={className} />;
    case "switch":
      return <SwitchIcon size={size} glow={glow} className={className} />;
    case "computador":
    case "computer":
    case "pc":
      return <ComputerIcon size={size} glow={glow} className={className} />;
    case "access point":
    case "accesspoint":
    case "ap":
      return <AccessPointIcon size={size} glow={glow} className={className} />;
    case "servidor":
    case "server":
      return <ServerIcon size={size} glow={glow} className={className} />;
    case "impresora":
    case "printer":
      return <PrinterIcon size={size} glow={glow} className={className} />;
    default:
      return null;
  }
};
