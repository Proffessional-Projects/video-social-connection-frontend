import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { POSITION } from '@/module/common/constants/common'
import { Slot } from '@radix-ui/react-slot'

export type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'
  | 'gradient'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs 2xl:text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-blue-400 to-blue-500 text-white hover:shadow-lg hover:shadow-blue-400/30 hover:scale-[1.02] active:scale-[0.98]',
        destructive:
          'bg-red-500 hover:bg-red-600 text-white hover:shadow-lg hover:shadow-red-500/30',
        outline:
          'border border-zinc-700 bg-transparent text-gray-300 hover:bg-zinc-800/50 hover:border-blue-500/50 hover:text-white',
        secondary: 'bg-white text-blue-600 hover:bg-blue-50',
        ghost: 'hover:bg-blue-500/20 hover:text-blue-400 text-gray-400',
        link: 'text-blue-500 hover:text-blue-400 underline-offset-4 hover:underline',
        gradient:
          'bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white hover:shadow-lg hover:shadow-blue-400/30 hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group'
      },
      size: {
        default: '!h-9 px-4 py-2 2xl:h-10',
        sm: '!h-8 rounded-lg px-3 text-[10px] md:text-xs 2xl:h-9',
        lg: '!h-11 rounded-lg px-8 text-sm md:text-base 2xl:h-12',
        icon: 'size-8 rounded-lg 2xl:size-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  icon?: React.ReactNode
  iconPosition?: POSITION
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      icon,
      iconPosition = POSITION.LEFT,
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button'
    const computedDisabled = disabled ?? isLoading

    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        aria-busy={isLoading}
        disabled={asChild ? undefined : computedDisabled}
        {...props}
      >
        {variant === 'gradient' && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 transition-opacity group-hover:opacity-100" />
        )}
        {isLoading && <Loader2 className="relative z-10 size-4 animate-spin" />}
        {!isLoading && icon && iconPosition === POSITION.LEFT && (
          <span className="relative z-10">{icon}</span>
        )}
        {children && <span className="relative z-10">{children}</span>}
        {!isLoading && icon && iconPosition === POSITION.RIGHT && (
          <span className="relative z-10">{icon}</span>
        )}
      </Comp>
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
