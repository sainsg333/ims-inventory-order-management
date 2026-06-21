import type { InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-950', props.className)} />;
}
