import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuantitySelectorProps {
  quantity: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (nextQuantity: number) => void;
  className?: string;
}

export function QuantitySelector({
  quantity,
  min = 1,
  max = 100,
  disabled = false,
  onChange,
  className,
}: QuantitySelectorProps) {
  const canDecrement = !disabled && quantity > min;
  const canIncrement = !disabled && quantity < max;

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-border bg-background',
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Decrease quantity"
        disabled={!canDecrement}
        onClick={() => onChange(quantity - 1)}
        className="rounded-r-none"
      >
        <Minus className="size-3.5" />
      </Button>
      <span
        aria-live="polite"
        className="min-w-8 px-2 text-center text-sm font-medium tabular-nums text-foreground"
      >
        {quantity}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Increase quantity"
        disabled={!canIncrement}
        onClick={() => onChange(quantity + 1)}
        className="rounded-l-none"
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
