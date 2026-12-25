import React from 'react';

interface LogoProps {
  size?: number;
  inverted?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export const MemorAnLogo: React.FC<LogoProps> = ({
  size = 32,
  inverted = false,
  showWordmark = true,
  className = '',
}) => {
  const strokePrimary = inverted ? '#F8F7F3' : '#101D2C';
  const gold = '#D8B66C';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer memory ring (open arc symbolizing time passing yet returning) */}
        <path
          d="M20 4.5C11.44 4.5 4.5 11.44 4.5 20C4.5 28.56 11.44 35.5 20 35.5C28.56 35.5 35.5 28.56 35.5 20"
          stroke={strokePrimary}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Delicate hourglass / infinity of souvenir inside */}
        <path
          d="M14 13.5H26L20 20L26 26.5H14L20 20L14 13.5Z"
          stroke={gold}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Guiding star spark for the enduring memory */}
        <circle cx="31.5" cy="9.5" r="2.75" fill={gold} />
      </svg>
      {showWordmark && (
        <span
          className={`font-display text-xl font-semibold tracking-tight leading-none whitespace-nowrap ${
            inverted ? 'text-[#F8F7F3]' : 'text-[#101D2C] dark:text-[#F4F2EC]'
          }`}
        >
          memor<span className="text-[#B89347] dark:text-[#D8B66C]">An</span>
        </span>
      )}
    </span>
  );
};
