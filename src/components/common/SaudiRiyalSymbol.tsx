import React from 'react';
import { formatNumber } from '../../utils/format';

/**
 * Crisp inline SVG of the official Saudi Riyal currency symbol (SAMA 2025)
 * with screen-reader fallback text "ريال سعودي".
 */
export const SaudiRiyalSymbol: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5 inline-block',
}) => (
  <svg
    viewBox="0 0 1124.14 1256.39"
    fill="currentColor"
    aria-label="ريال سعودي"
    className={className}
  >
    <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z" />
    <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z" />
  </svg>
);

interface PriceProps {
  amount: number;
  originalAmount?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const PriceDisplay: React.FC<PriceProps> = ({
  amount,
  originalAmount,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: { main: 'text-sm font-bold', sym: 'w-3 h-3', old: 'text-xs' },
    md: { main: 'text-base font-bold', sym: 'w-3.5 h-3.5', old: 'text-xs' },
    lg: { main: 'text-xl font-extrabold', sym: 'w-4 h-4', old: 'text-sm' },
    xl: { main: 'text-2xl sm:text-3xl font-extrabold', sym: 'w-5 h-5', old: 'text-base' },
  }[size];

  const hasDiscount = originalAmount && originalAmount > amount;

  return (
    <div className={`inline-flex flex-wrap items-baseline gap-1.5 ${className}`}>
      <span className={`inline-flex items-center gap-1 text-[#202124] ${sizeClasses.main}`}>
        <span dir="ltr">{formatNumber(amount)}</span>
        <SaudiRiyalSymbol className={`${sizeClasses.sym} text-[#202124]`} />
      </span>
      {hasDiscount && (
        <span className={`inline-flex items-center gap-0.5 text-gray-400 line-through font-normal ${sizeClasses.old}`}>
          <span dir="ltr">{formatNumber(originalAmount)}</span>
          <span className="text-[10px]">ر.س</span>
        </span>
      )}
    </div>
  );
};
