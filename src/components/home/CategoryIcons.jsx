import React from "react";

// 1. Fiction: Open amber book with red sparkle
export const FictionIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Open book back cover shadow */}
    <path
      d="M24 35C19 32 12 32 7 33.5V17C12 15.5 19 15.5 24 18.5C29 15.5 36 15.5 41 17V33.5C36 32 29 32 24 35Z"
      fill="#D97706"
    />
    {/* Open book main pages */}
    <path
      d="M24 33.5C19.2 30.5 12.5 30.5 7.5 32V15.5C12.5 14 19.2 14 24 17C28.8 14 35.5 14 40.5 15.5V32C35.5 30.5 28.8 30.5 24 33.5Z"
      fill="#F59E0B"
    />
    {/* Spine line */}
    <line x1="24" y1="17" x2="24" y2="33.5" stroke="#B45309" strokeWidth="1.5" />
    
    {/* Left page lines */}
    <path d="M11 19.5C14.5 18.8 18 19 20.5 20.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M11 23.5C14.5 22.8 18 23 20.5 24.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M11 27.5C14.5 26.8 18 27 20.5 28.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
    
    {/* Right page lines */}
    <path d="M27.5 20.5C30 19 33.5 18.8 37 19.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M27.5 24.5C30 23 33.5 22.8 37 23.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M27.5 28.5C30 27 33.5 26.8 37 27.5" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />

    {/* Red 4-point sparkle star on top right */}
    <path
      d="M37 7C37 10.2 39 12 42 12C39 12 37 13.8 37 17C37 13.8 35 12 32 12C35 12 37 10.2 37 7Z"
      fill="#EF4444"
    />
    <circle cx="37" cy="12" r="0.8" fill="#FFF" />
  </svg>
);

// 2. Non-Fiction: Green globe resting on stacked red and navy books
export const NonFictionIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Bottom book: Red */}
    <rect x="11" y="34.5" width="26" height="5" rx="1.5" fill="#EF4444" />
    <rect x="13" y="35.5" width="22" height="3" fill="#FEE2E2" />
    <rect x="11" y="34.5" width="4.5" height="5" rx="1.5" fill="#DC2626" />
    
    {/* Top book: Dark navy / slate */}
    <rect x="13" y="28.5" width="22" height="5" rx="1.5" fill="#1E293B" />
    <rect x="15" y="29.5" width="18" height="3" fill="#F1F5F9" />
    <rect x="13" y="28.5" width="4" height="5" rx="1.5" fill="#0F172A" />

    {/* Globe */}
    <circle cx="24" cy="17" r="9.5" fill="#10B981" />
    {/* Continents / grid markings */}
    <path
      d="M18.5 12C20.5 13.8 22 15 21.5 17C21 19 19.5 20 17 20M24 7.5C26.5 11 27.5 15 26 19C24.5 22 22.5 24.5 22 26.5M29.5 12.5C31.5 14.5 32 17 31 19C30 21 28 22.5 26 23"
      stroke="#047857"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 3. Self Help: Glowing golden-yellow lightbulb with growth arrow inside and screw base
export const SelfHelpIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Radiating inspiration rays */}
    <line x1="24" y1="4" x2="24" y2="7.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="13.5" y1="9" x2="16" y2="11.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="34.5" y1="9" x2="32" y2="11.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="9" y1="19" x2="12.5" y2="19" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="35.5" y1="19" x2="39" y2="19" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />

    {/* Lightbulb glass body */}
    <path
      d="M16.5 19C16.5 14.8579 19.8579 11.5 24 11.5C28.1421 11.5 31.5 14.8579 31.5 19C31.5 22.2 29.8 24.8 27.5 26.2V29C27.5 29.5 27 30 26.5 30H21.5C21 30 20.5 29.5 20.5 29V26.2C18.2 24.8 16.5 22.2 16.5 19Z"
      fill="#FBBF24"
    />

    {/* Upward growth arrow inside bulb */}
    <path
      d="M24 25.5V16M24 16L20.5 19.5M24 16L27.5 19.5"
      stroke="#B45309"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Screw base threads */}
    <line x1="21" y1="31.5" x2="27" y2="31.5" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="21.5" y1="34.5" x2="26.5" y2="34.5" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
    {/* Base contact point */}
    <path d="M22.5 37C22.5 36.5 25.5 36.5 25.5 37C25.5 38 22.5 38 22.5 37Z" fill="#475569" />
  </svg>
);

// 4. Business: Purple briefcase with neon green growth arrow
export const BusinessIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Green growth zigzag chart arrow */}
    <path
      d="M28 15L31.5 11.5L35.5 14.5L40 9M40 9H34.5M40 9V14.5"
      stroke="#10B981"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Briefcase Handle */}
    <path
      d="M19 18V14.5C19 13.4 19.9 12.5 21 12.5H27C28.1 12.5 29 13.4 29 14.5V18"
      stroke="#6D28D9"
      strokeWidth="2.2"
      strokeLinecap="round"
    />

    {/* Briefcase Body */}
    <rect x="11" y="18" width="26" height="18" rx="4" fill="#8B5CF6" />
    
    {/* Seam line */}
    <line x1="11" y1="24.5" x2="37" y2="24.5" stroke="#7C3AED" strokeWidth="1.8" />
    
    {/* Central Clasp */}
    <rect x="22" y="18" width="4" height="6.5" rx="1.2" fill="#DDD6FE" />
    <rect x="22.5" y="25" width="3" height="3" rx="0.8" fill="#FBBF24" />
  </svg>
);

// 5. Kids: ABC Toy building blocks and pink rattle / lollipop
export const KidsIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Pink pinwheel / rattle on stick */}
    <line x1="36" y1="23" x2="36" y2="36" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <circle cx="36" cy="21" r="5" fill="#EC4899" />
    <circle cx="36" cy="21" r="2.2" fill="#F472B6" />

    {/* Block C (Top - Yellow) */}
    <rect x="18.5" y="13" width="11" height="11" rx="2" fill="#FBBF24" />
    <text
      x="24"
      y="21.5"
      fill="#B45309"
      fontSize="8.5"
      fontWeight="bold"
      fontFamily="system-ui, -apple-system, sans-serif"
      textAnchor="middle"
    >
      C
    </text>

    {/* Block A (Bottom Left - Red) */}
    <rect x="11.5" y="25" width="11" height="11" rx="2" fill="#EF4444" />
    <text
      x="17"
      y="33.5"
      fill="#FFFFFF"
      fontSize="8.5"
      fontWeight="bold"
      fontFamily="system-ui, -apple-system, sans-serif"
      textAnchor="middle"
    >
      A
    </text>

    {/* Block B (Bottom Right - Blue) */}
    <rect x="23.5" y="25" width="11" height="11" rx="2" fill="#3B82F6" />
    <text
      x="29"
      y="33.5"
      fill="#FFFFFF"
      fontSize="8.5"
      fontWeight="bold"
      fontFamily="system-ui, -apple-system, sans-serif"
      textAnchor="middle"
    >
      B
    </text>
  </svg>
);

// 6. Biography: Framed portrait with person silhouette
export const BiographyIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Outer picture frame */}
    <rect
      x="13"
      y="10"
      width="22"
      height="28"
      rx="3"
      fill="#FEF3C7"
      stroke="#B45309"
      strokeWidth="2.8"
    />
    
    {/* Silhouette Head */}
    <circle cx="24" cy="20.5" r="4" fill="#1E293B" />
    
    {/* Silhouette Shoulders Bust */}
    <path
      d="M17.5 32C17.5 27.5 20.2 26 24 26C27.8 26 30.5 27.5 30.5 32"
      fill="#1E293B"
    />
  </svg>
);

// 7. Academic: Graduation mortarboard cap resting on textbook
export const AcademicIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Teal textbook base */}
    <rect x="12" y="30.5" width="24" height="5" rx="1.5" fill="#0D9488" />
    <rect x="14" y="31.8" width="20" height="2.4" fill="#CCFBF1" />
    <rect x="12" y="30.5" width="4.5" height="5" rx="1.5" fill="#042F2E" />

    {/* Mortarboard skullcap */}
    <path d="M19 25.5V28C19 29.5 21 30.2 24 30.2C27 30.2 29 29.5 29 28V25.5" fill="#1E293B" />

    {/* Mortarboard Diamond Top */}
    <path d="M24 15L37 20.5L24 26L11 20.5L24 15Z" fill="#0F172A" />

    {/* Center button */}
    <circle cx="24" cy="20.5" r="1.5" fill="#F59E0B" />

    {/* Gold Tassel */}
    <path
      d="M31.5 21.5V27M31.5 27L30 29.5M31.5 27L33 29.5"
      stroke="#F59E0B"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 8. Comics: Comic blast explosion with POW!
export const ComicsIcon = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Outer Orange Blast */}
    <path
      d="M24 6.5L27.5 12L33.5 9.5L34.5 15.5L40.5 16.5L38.5 22.5L43.5 25.5L39.5 30L42 35.5L36 36L35 42L29.5 39.5L26.5 44L24 39.5L21.5 44L18.5 39.5L13 42L12 36L6 35.5L8.5 30L4.5 25.5L9.5 22.5L7.5 16.5L13.5 15.5L14.5 9.5L20.5 12L24 6.5Z"
      fill="#F59E0B"
    />
    
    {/* Inner Yellow Blast */}
    <path
      d="M24 10L26.5 14.5L31.5 12.5L32.5 17.5L37.5 18L35.5 23L39.5 25.5L36 29L38 33.5L33 34L32 38.5L28 36.5L25.5 40L24 36.5L22.5 40L20 36.5L16 38.5L15 34L10 33.5L12 29L8.5 25.5L12.5 23L10.5 18L15.5 17.5L16.5 12.5L21.5 14.5L24 10Z"
      fill="#FDE047"
    />

    {/* Red POW! text */}
    <text
      x="24"
      y="28"
      fill="#EF4444"
      stroke="#FFFFFF"
      strokeWidth="0.8"
      fontSize="9.5"
      fontWeight="900"
      fontStyle="italic"
      fontFamily="'Impact', 'Arial Black', sans-serif"
      textAnchor="middle"
      letterSpacing="-0.3"
    >
      POW!
    </text>
  </svg>
);

