'use client';
import React from 'react';

export default function GhristuLogo({
  size = 44,
  variant = 'full',
  className = '',
  printMode = false
}) {
  // Compact square tiger emblem icon mode
  if (variant === 'icon') {
    return (
      <img
        src="/ghristu-favicon.png"
        alt="G H Raisoni International Skill Tech University, Pune"
        style={{ width: size, height: size }}
        className={`rounded-xl object-contain bg-[#5C0F8B] border border-[#C49A6C]/45 shadow-md shrink-0 ${className}`}
      />
    );
  }

  // Full official G H Raisoni International Skill Tech University, Pune horizontal banner logo
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl overflow-hidden bg-[#5C0F8B] ${
        printMode
          ? 'border border-[#5C0F8B] px-2 py-1'
          : 'border border-[#C49A6C]/40 shadow-lg shadow-purple-950/60 px-2 py-0.5'
      } ${className}`}
    >
      <img
        src="/ghristu-logo.png"
        alt="G H Raisoni International Skill Tech University, Pune"
        style={{ height: size, width: 'auto' }}
        className="block object-contain select-none"
      />
    </div>
  );
}
