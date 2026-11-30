import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverGlow?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverGlow = false,
  noPadding = false,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'relative rounded-2xl bg-sphere-card/85 backdrop-blur-xl border border-slate-800/80 shadow-lg transition-all duration-300',
        hoverGlow &&
          'hover:border-indigo-500/40 hover:shadow-[0_0_30px_-8px_rgba(99,102,241,0.22)]',
        !noPadding && 'p-5 sm:p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

