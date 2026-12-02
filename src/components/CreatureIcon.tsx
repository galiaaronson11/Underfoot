import React from 'react';
import {CreatureType} from '../types/studio';

interface CreatureIconProps {
  type: CreatureType;
  className?: string;
}

export const CreatureIcon: React.FC<CreatureIconProps> = ({
  type,
  className = 'w-7 h-7',
}) => {
  switch (type) {
    case 'ant':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <g stroke="#1C1917" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 14L11 11L8 7" />
            <path d="M20 14L25 11L28 7" />
            <path d="M16 17.5L10 17.5L7 19" />
            <path d="M20 17.5L26 17.5L29 19" />
            <path d="M16.5 20.5L11 24L8.5 29" />
            <path d="M19.5 20.5L25 24L27.5 29" />
            <path d="M16.5 8.5L14 5L11.5 3.5" strokeWidth="1.05" />
            <path d="M19.5 8.5L22 5L24.5 3.5" strokeWidth="1.05" />
          </g>
          <ellipse cx="18" cy="10" rx="2.7" ry="2.8" fill="#18181B" />
          <ellipse cx="18" cy="16" rx="2.1" ry="3.2" fill="#27272A" />
          <circle cx="18" cy="20" r="1.1" fill="#18181B" />
          <ellipse cx="18" cy="26" rx="4.1" ry="5.3" fill="#111111" />
          <ellipse cx="16.7" cy="24.5" rx="1.2" ry="2.4" fill="rgba(255,255,255,0.22)" />
        </svg>
      );

    case 'ladybug':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <defs>
            <radialGradient id="lbShell" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#F05252" />
              <stop offset="50%" stopColor="#D92626" />
              <stop offset="100%" stopColor="#6E1414" />
            </radialGradient>
          </defs>
          <g stroke="#1C1917" strokeWidth="1.2" strokeLinecap="round">
            <path d="M12 15L8 12.5L6 11" />
            <path d="M24 15L28 12.5L30 11" />
            <path d="M11 20L6.5 20L5 21.5" />
            <path d="M25 20L29.5 20L31 21.5" />
            <path d="M12 25.5L8 28L6.5 30" />
            <path d="M24 25.5L28 28L29.5 30" />
          </g>
          <ellipse cx="18" cy="10.5" rx="4.4" ry="3.4" fill="#18181B" />
          <ellipse cx="14.8" cy="10.2" rx="1.2" ry="0.8" fill="#EFEAE0" />
          <ellipse cx="21.2" cy="10.2" rx="1.2" ry="0.8" fill="#EFEAE0" />
          <ellipse cx="18" cy="21" rx="8.6" ry="9.4" fill="url(#lbShell)" stroke="#450A0A" strokeWidth="0.9" />
          <line x1="18" y1="11.8" x2="18" y2="30.2" stroke="#18181B" strokeWidth="1" />
          <circle cx="18" cy="14.8" r="1.25" fill="#141414" />
          <circle cx="13.5" cy="17.5" r="1.45" fill="#141414" />
          <circle cx="22.5" cy="17.5" r="1.45" fill="#141414" />
          <circle cx="13" cy="23" r="1.45" fill="#141414" />
          <circle cx="23" cy="23" r="1.45" fill="#141414" />
          <circle cx="14.8" cy="27.2" r="1.15" fill="#141414" />
          <circle cx="21.2" cy="27.2" r="1.15" fill="#141414" />
          <ellipse cx="14.2" cy="15.5" rx="2.1" ry="1.1" transform="rotate(-25 14.2 15.5)" fill="rgba(255,255,255,0.34)" />
        </svg>
      );

    case 'bee':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <defs>
            <radialGradient id="beeAbd" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#F2C400" />
              <stop offset="100%" stopColor="#9A6008" />
            </radialGradient>
          </defs>
          <ellipse cx="10.5" cy="18.5" rx="6.5" ry="2.7" transform="rotate(-32 10.5 18.5)" fill="rgba(255,253,245,0.68)" stroke="rgba(82,72,58,0.7)" strokeWidth="0.9" />
          <ellipse cx="25.5" cy="18.5" rx="6.5" ry="2.7" transform="rotate(32 25.5 18.5)" fill="rgba(255,253,245,0.68)" stroke="rgba(82,72,58,0.7)" strokeWidth="0.9" />
          <path d="M15 15L7 19M21 15L29 19" stroke="rgba(92,78,60,0.45)" strokeWidth="0.7" />
          <ellipse cx="18" cy="23" rx="5.2" ry="7.2" fill="url(#beeAbd)" stroke="#3F2B14" strokeWidth="0.85" />
          <path d="M13.2 20H22.8M12.9 23.5H23.1M14 27H22" stroke="#1E160E" strokeWidth="2.1" />
          <ellipse cx="18" cy="14.2" rx="3.7" ry="3.3" fill="#633B14" />
          <circle cx="18" cy="9.5" r="2.3" fill="#1A140F" />
          <path d="M16.8 7.5L14.5 4.5M19.2 7.5L21.5 4.5" stroke="#1A140F" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 'dung_beetle':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <defs>
            <radialGradient id="scarabShell" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="30%" stopColor="#43A047" />
              <stop offset="65%" stopColor="#2E7D32" />
              <stop offset="100%" stopColor="#103D16" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="5.6" r="3.9" fill="#7C5E3E" stroke="#2A1D12" strokeWidth="0.9" />
          <circle cx="19.3" cy="5.1" r="0.9" fill="#1E6FD9" />
          <g stroke="#123A1C" strokeWidth="1.45" strokeLinecap="round">
            <path d="M12 15.5L7 12.5L5.5 10" />
            <path d="M24 15.5L29 12.5L30.5 10" />
            <path d="M11 21L6 21.5L5 24" />
            <path d="M25 21L30 21.5L31 24" />
            <path d="M12 26.5L7.5 29.5L6.5 31.5" />
            <path d="M24 26.5L28.5 29.5L29.5 31.5" />
          </g>
          <ellipse cx="18" cy="13.2" rx="5" ry="3.2" fill="#1B5E20" stroke="#0A290E" strokeWidth="0.8" />
          <ellipse cx="18" cy="22.5" rx="7.6" ry="8.1" fill="url(#scarabShell)" stroke="#0A290E" strokeWidth="0.9" />
          <line x1="18" y1="15.5" x2="18" y2="30.4" stroke="#0A290E" strokeWidth="0.9" />
          <ellipse cx="14.5" cy="18.2" rx="1.8" ry="1" transform="rotate(-25 14.5 18.2)" fill="rgba(255,255,255,0.4)" />
        </svg>
      );

    case 'fly':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <defs>
            <radialGradient id="flyAbd" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#1E6FD9" />
              <stop offset="100%" stopColor="#123A78" />
            </radialGradient>
          </defs>
          <g stroke="#18181B" strokeWidth="1.05" strokeLinecap="round">
            <path d="M14.5 15L9 13L7 10" />
            <path d="M21.5 15L27 13L29 10" />
            <path d="M14 19L8 20L6.5 23" />
            <path d="M22 19L28 20L29.5 23" />
            <path d="M14.5 23.5L9.5 27L8 30" />
            <path d="M21.5 23.5L26.5 27L28 30" />
          </g>
          <ellipse cx="10.5" cy="21" rx="6.4" ry="2.7" transform="rotate(-34 10.5 21)" fill="rgba(241,248,255,0.68)" stroke="rgba(30,84,160,0.7)" strokeWidth="0.9" />
          <ellipse cx="25.5" cy="21" rx="6.4" ry="2.7" transform="rotate(34 25.5 21)" fill="rgba(241,248,255,0.68)" stroke="rgba(30,84,160,0.7)" strokeWidth="0.9" />
          <ellipse cx="18" cy="23.5" rx="4.4" ry="6" fill="url(#flyAbd)" stroke="#0B244D" strokeWidth="0.85" />
          <ellipse cx="18" cy="15.5" rx="3.7" ry="3.4" fill="#1854A8" stroke="#0B244D" strokeWidth="0.85" />
          <circle cx="18" cy="10.2" r="2.7" fill="#1E293B" />
          <ellipse cx="15.7" cy="9.6" rx="1.8" ry="2.1" fill="#BE123C" stroke="#4C0519" strokeWidth="0.5" />
          <ellipse cx="20.3" cy="9.6" rx="1.8" ry="2.1" fill="#BE123C" stroke="#4C0519" strokeWidth="0.5" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <defs>
            <radialGradient id="bfWing" cx="45%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </radialGradient>
          </defs>
          <path d="M17 16C12 10 5 11 5.5 16.5C6 21 12.5 21 17 18.5Z" fill="url(#bfWing)" stroke="#1C1917" strokeWidth="1" />
          <path d="M19 16C24 10 31 11 30.5 16.5C30 21 23.5 21 19 18.5Z" fill="url(#bfWing)" stroke="#1C1917" strokeWidth="1" />
          <path d="M17 19C12 20 7 25 9.5 28.5C12.5 31.5 17 26.5 17.5 21.5Z" fill="url(#bfWing)" stroke="#1C1917" strokeWidth="1" />
          <path d="M19 19C24 20 29 25 26.5 28.5C23.5 31.5 19 26.5 18.5 21.5Z" fill="url(#bfWing)" stroke="#1C1917" strokeWidth="1" />
          <ellipse cx="18" cy="20" rx="1.6" ry="7.2" fill="#1C1917" />
          <circle cx="18" cy="11.5" r="1.7" fill="#1C1917" />
          <path d="M17.2 10L14 5.5M18.8 10L22 5.5" stroke="#1C1917" strokeWidth="0.95" strokeLinecap="round" />
          <circle cx="13.8" cy="5.3" r="0.9" fill="#1C1917" />
          <circle cx="22.2" cy="5.3" r="0.9" fill="#1C1917" />
        </svg>
      );

    case 'dragonfly':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <ellipse cx="9.5" cy="15" rx="7.2" ry="2.1" transform="rotate(-14 9.5 15)" fill="rgba(245,240,255,0.68)" stroke="#6B21A8" strokeWidth="0.85" />
          <ellipse cx="26.5" cy="15" rx="7.2" ry="2.1" transform="rotate(14 26.5 15)" fill="rgba(245,240,255,0.68)" stroke="#6B21A8" strokeWidth="0.85" />
          <ellipse cx="10" cy="19.5" rx="6.6" ry="1.9" transform="rotate(12 10 19.5)" fill="rgba(245,240,255,0.62)" stroke="#6B21A8" strokeWidth="0.85" />
          <ellipse cx="26" cy="19.5" rx="6.6" ry="1.9" transform="rotate(-12 26 19.5)" fill="rgba(245,240,255,0.62)" stroke="#6B21A8" strokeWidth="0.85" />
          <ellipse cx="18" cy="24.5" rx="1.5" ry="7.8" fill="#7E22CE" stroke="#3B0764" strokeWidth="0.8" />
          <ellipse cx="18" cy="14.2" rx="2.7" ry="3.1" fill="#6B21A8" stroke="#3B0764" strokeWidth="0.8" />
          <circle cx="18" cy="9.6" r="2.2" fill="#3B0764" />
          <circle cx="16.4" cy="9.2" r="1.4" fill="#9333EA" />
          <circle cx="19.6" cy="9.2" r="1.4" fill="#9333EA" />
        </svg>
      );

    case 'cricket':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <g stroke="#451A03" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 21L9 26L7.5 31" strokeWidth="2.1" />
            <path d="M21 21L27 26L28.5 31" strokeWidth="2.1" />
            <path d="M15 15L10 13.5L8.5 11.5" strokeWidth="1.2" />
            <path d="M21 15L26 13.5L27.5 11.5" strokeWidth="1.2" />
            <path d="M15 18L10 18.5L8.5 20.5" strokeWidth="1.2" />
            <path d="M21 18L26 18.5L27.5 20.5" strokeWidth="1.2" />
            <path d="M16.5 8.5L12 4.5L9 3.5" strokeWidth="0.95" />
            <path d="M19.5 8.5L24 4.5L27 3.5" strokeWidth="0.95" />
          </g>
          <ellipse cx="18" cy="21.5" rx="4.2" ry="7.4" fill="#854D0E" stroke="#291002" strokeWidth="0.9" />
          <line x1="18" y1="15" x2="18" y2="28.5" stroke="rgba(254,243,199,0.28)" strokeWidth="0.8" />
          <ellipse cx="18" cy="14" rx="3.4" ry="2.5" fill="#713F12" stroke="#291002" strokeWidth="0.85" />
          <circle cx="18" cy="10" r="2.3" fill="#451A03" />
        </svg>
      );

    case 'mantis':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <g stroke="#831843" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16.5 12L10.5 9L13 5.5" strokeWidth="1.6" />
            <path d="M19.5 12L25.5 9L23 5.5" strokeWidth="1.6" />
            <path d="M16 19L9.5 21.5L7.5 25" strokeWidth="1.15" />
            <path d="M20 19L26.5 21.5L28.5 25" strokeWidth="1.15" />
            <path d="M16 23.5L10.5 27.5L8.5 31" strokeWidth="1.15" />
            <path d="M20 23.5L25.5 27.5L27.5 31" strokeWidth="1.15" />
          </g>
          <ellipse cx="18" cy="23.5" rx="4.2" ry="7.2" fill="#DB2777" stroke="#500724" strokeWidth="0.9" />
          <ellipse cx="18" cy="14" rx="1.6" ry="4.4" fill="#BE185D" stroke="#500724" strokeWidth="0.8" />
          <polygon points="18,6.5 14.5,10.2 21.5,10.2" fill="#F472B6" stroke="#500724" strokeWidth="0.8" />
          <circle cx="14.6" cy="9.9" r="0.9" fill="#500724" />
          <circle cx="21.4" cy="9.9" r="0.9" fill="#500724" />
        </svg>
      );

    case 'firefly':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <circle cx="18" cy="27.5" r="5.5" fill="rgba(163,230,53,0.42)" />
          <ellipse cx="11.5" cy="19.5" rx="5.5" ry="2.1" transform="rotate(-30 11.5 19.5)" fill="rgba(204,251,241,0.68)" stroke="#0D9488" strokeWidth="0.8" />
          <ellipse cx="24.5" cy="19.5" rx="5.5" ry="2.1" transform="rotate(30 24.5 19.5)" fill="rgba(204,251,241,0.68)" stroke="#0D9488" strokeWidth="0.8" />
          <ellipse cx="18" cy="27" rx="3.3" ry="3" fill="#D9F99D" />
          <ellipse cx="18" cy="20" rx="4.3" ry="6.2" fill="#0D9488" stroke="#042F2E" strokeWidth="0.85" />
          <line x1="18" y1="14" x2="18" y2="26" stroke="#042F2E" strokeWidth="0.8" />
          <ellipse cx="18" cy="12" rx="3.4" ry="2.7" fill="#0F766E" stroke="#042F2E" strokeWidth="0.85" />
          <circle cx="18" cy="11.8" r="1.2" fill="#F59E0B" />
          <path d="M16.8 9.6L14.5 6.2M19.2 9.6L21.5 6.2" stroke="#042F2E" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
      );
  }
};
