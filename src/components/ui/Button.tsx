import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const base =
  'caps inline-flex items-center justify-center gap-2 rounded-full tracking-[0.14em] transition-[background,color,box-shadow,transform,border-color] duration-300 disabled:cursor-not-allowed disabled:opacity-50 select-none';

const variants: Record<Variant, string> = {
  primary:
    'sheen bg-ink text-abyss shadow-[inset_0_0_0_1px_rgb(201_162_74/0.7),inset_0_0_0_3px_var(--color-ink),inset_0_0_0_4px_rgb(201_162_74/0.45),0_12px_30px_-12px_rgb(15_27_45/0.6)] hover:shadow-[inset_0_0_0_1px_rgb(241_220_158/0.95),inset_0_0_0_3px_var(--color-ink),inset_0_0_0_4px_rgb(201_162_74/0.7),0_18px_40px_-14px_rgb(125_90_18/0.7)] active:scale-[0.98]',
  secondary: 'border border-gold-line bg-night/70 text-ink hover:border-gold hover:bg-fill active:scale-[0.98]',
  ghost: 'text-ink hover:bg-fill',
  danger: 'bg-[#ff5c7a]/15 text-bad border border-[#ff5c7a]/50 hover:bg-[#ff5c7a]/25',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[0.66rem]',
  md: 'h-11 px-5 text-[0.72rem]',
  lg: 'h-14 px-8 text-[0.8rem]',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', className, type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />;
});

interface ButtonLinkProps extends LinkProps {
  variant?: Variant;
  size?: Size;
}

export function ButtonLink({ variant = 'secondary', size = 'md', className, ...props }: ButtonLinkProps) {
  return <Link className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
