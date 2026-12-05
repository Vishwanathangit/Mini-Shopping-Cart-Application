import { useState } from 'react';
import { ImageOff, Trash2 } from 'lucide-react';
import { QuantitySelector } from '@/components/common/QuantitySelector';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { CartItem as CartItemType } from '@/types/cart.types';
import { formatCurrency } from '@/utils/format-currency';

interface CartItemProps {
  item: CartItemType;
  disabled?: boolean;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (item: CartItemType) => void;
}

export function CartItem({
  item,
  disabled = false,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const [imageError, setImageError] = useState(false);
  const maxQuantity = Math.min(100, Math.max(1, item.product.stock));
  const exceedsStock = item.quantity > item.product.stock;

  return (
    <Card className="py-4 transition-colors hover:border-border/80">
      <CardContent className="flex flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-start gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
            {imageError ? (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <ImageOff className="size-5" />
              </div>
            ) : (
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <h3 className="truncate font-semibold text-foreground">
              {item.product.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              Unit price:{' '}
              <span className="font-medium tabular-nums text-foreground">
                {formatCurrency(item.product.price)}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {item.product.stock <= 0 ? (
                <Badge variant="destructive">Out of Stock</Badge>
              ) : exceedsStock ? (
                <Badge variant="destructive">
                  Only {item.product.stock} available
                </Badge>
              ) : (
                <Badge variant="outline">
                  {item.product.stock} in stock
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 sm:justify-end sm:gap-5 sm:border-t-0 sm:pt-0">
          <QuantitySelector
            quantity={item.quantity}
            min={1}
            max={maxQuantity}
            disabled={disabled || item.product.stock <= 0}
            onChange={(nextQty) => onUpdateQuantity(item.id, nextQty)}
          />

          <div className="min-w-[84px] text-right">
            <p className="text-xs text-muted-foreground">Subtotal</p>
            <p className="font-bold tabular-nums text-foreground">
              {formatCurrency(item.subtotal)}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${item.product.name}`}
            disabled={disabled}
            onClick={() => onRemove(item)}
            className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
