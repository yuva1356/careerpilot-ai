import React from 'react';
import { cn } from '../../utils/cn';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-xl p-6 transition-all duration-200',
        hoverEffect && 'hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-card dark:hover:shadow-card-dark cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
