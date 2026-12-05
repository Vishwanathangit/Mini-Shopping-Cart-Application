import { cn as cnMerge } from 'cn';

export function cn(...inputs: Parameters<typeof cnMerge>): string {
  return cnMerge(...inputs);
}
