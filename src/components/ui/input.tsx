import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-9 w-full min-w-0 rounded-md border border-zinc-700 bg-black/40 px-3 py-1 text-base text-white outline-none transition-[color,box-shadow] selection:bg-blue-500 selection:text-white file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-white placeholder:text-gray-500 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-400/20',
        'aria-invalid:ring-red-500/20 aria-invalid:border-red-500/30',
        className
      )}
      {...props}
    />
  )
}

export { Input }
