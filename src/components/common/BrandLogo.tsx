import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  darkText?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  darkText = true,
  className = '',
}) => {
  const imgSize = {
    sm: 'w-10 h-10',
    md: 'w-11 h-11 sm:w-12 sm:h-12',
    lg: 'w-14 h-14 sm:w-16 sm:h-16',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <img
        src="/images/logo.png"
        alt="شعار طرق التوفير TOROQ TAWFEER"
        className={`${imgSize} rounded-full object-contain shrink-0 shadow-xs`}
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-extrabold tracking-tight ${
              size === 'lg' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
            } ${darkText ? 'text-[#202124]' : 'text-white'}`}
          >
            طرق التوفير
          </span>
          <span
            dir="ltr"
            className={`text-[10px] sm:text-[11px] font-bold tracking-wider uppercase ${
              darkText ? 'text-[#E60000]' : 'text-[#FFD600]'
            }`}
          >
            TOROQ TAWFEER
          </span>
        </div>
      )}
    </div>
  );
};
