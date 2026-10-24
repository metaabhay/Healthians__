import React from 'react';
import { cn } from '@/lib/utils';

interface TooltipProviderProps {
  children: React.ReactNode;
}

// Lazy context creation - only create on client side
let TooltipContext: React.Context<{
  openTooltip: string | null;
  setOpenTooltip: (id: string | null) => void;
} | undefined>;

function getTooltipContext() {
  if (!TooltipContext) {
    TooltipContext = React.createContext<{
      openTooltip: string | null;
      setOpenTooltip: (id: string | null) => void;
    } | undefined>({ openTooltip: null, setOpenTooltip: () => {} });
  }
  return TooltipContext;
}

export function TooltipProvider({ children }: TooltipProviderProps) {
  const [openTooltip, setOpenTooltip] = React.useState<string | null>(null);
  const context = getTooltipContext();
  
  return (
    <context.Provider value={{ openTooltip, setOpenTooltip }}>
      {children}
    </context.Provider>
  );
}

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  delay?: number;
}

export function Tooltip({ children, content, side = 'top', align = 'center', delay = 200 }: TooltipProps) {
  const context = getTooltipContext();
  const { openTooltip, setOpenTooltip } = React.useContext(context)!;
  const tooltipId = React.useId();
  const [isOpen, setIsOpen] = React.useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>();

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
      setOpenTooltip(tooltipId);
    }, delay);
  };

  const handleMouseLeave = () => {
    clearTimeout(timeoutRef.current);
    setIsOpen(false);
    if (openTooltip === tooltipId) setOpenTooltip(null);
  };

  return (
    <div className="relative inline-block" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {React.cloneElement(children as React.ReactElement, { 'aria-describedby': isOpen ? tooltipId : undefined })}
      {isOpen && openTooltip === tooltipId && (
        <div
          id={tooltipId}
          role="tooltip"
          className={cn(
            'absolute z-50 px-3 py-2 text-xs font-medium text-text-inverse bg-text-primary rounded-md shadow-strong ' +
            'animate-fade-in whitespace-nowrap max-w-xs',
            side === 'top' && 'bottom-full left-1/2 -translate-x-1/2 mb-2',
            side === 'bottom' && 'top-full left-1/2 -translate-x-1/2 mt-2',
            side === 'left' && 'right-full top-1/2 -translate-y-1/2 mr-2',
            side === 'right' && 'left-full top-1/2 -translate-y-1/2 ml-2',
            align === 'start' && (side === 'top' || side === 'bottom') && '-translate-x-0 left-0',
            align === 'end' && (side === 'top' || side === 'bottom') && '-translate-x-full right-0',
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}

interface TooltipTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

export function TooltipTrigger({ children, asChild = false }: TooltipTriggerProps) {
  if (asChild) return children as React.ReactElement;
  return <span className="inline-block">{children}</span>;
}

interface TooltipContentProps {
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

export function TooltipContent({ children, className, ...props }: TooltipContentProps) {
  return <div className={cn('', className)} {...props}>{children}</div>;
}

interface TooltipProviderProps {
  children: React.ReactNode;
}