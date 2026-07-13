import React from 'react';
import { ArrowRight } from 'lucide-react';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  id?: string;
  variant?: 'primary' | 'secondary' | 'white';
  children: React.ReactNode;
  showArrow?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

export default function PrimaryButton({
  id,
  variant = 'primary',
  children,
  showArrow = true,
  className = '',
  onClick,
  ...props
}: PrimaryButtonProps) {
  // 스타일 매핑
  const baseStyle =
    'inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm text-sm md:text-base font-bold tracking-wide transition-all duration-300 select-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 focus-visible:ring-offset-2 active:scale-[0.98]';

  const variants = {
    primary:
      'bg-brand-primary text-white hover:bg-brand-primary-hover shadow-lg shadow-blue-200/50 focus-visible:bg-brand-primary-hover',
    secondary:
      'bg-transparent border border-brand-primary text-brand-primary hover:bg-brand-primary-light focus-visible:bg-brand-primary-light',
    white:
      'bg-white text-brand-primary hover:bg-brand-primary-light border border-transparent hover:border-brand-primary-light focus-visible:bg-brand-primary-light',
  };

  return (
    <button
      id={id}
      onClick={onClick}
      className={`${baseStyle} ${variants[variant]} ${className} group`}
      {...props}
    >
      <span>{children}</span>
      {showArrow && (
        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </button>
  );
}

