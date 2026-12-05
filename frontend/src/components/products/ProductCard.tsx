import { useState } from 'react';
import { ImageOff, ShoppingCart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { Product } from '@/types/product.types';
import { formatCurrency } from '@/utils/format-currency';

interface ProductCardProps {
  product: Product;
  isAdding?: boolean;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  isAdding = false,
  onAddToCart,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-xl border-border/80 bg-card py-0 shadow-none transition-all duration-200 hover:border-primary/35 hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {imageError ? (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="size-8" />
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <div className="absolute top-2.5 left-2.5">
          {isOutOfStock ? (
            <Badge variant="destructive" className="rounded-md px-2 py-0.5 shadow-xs">
              Out of Stock
            </Badge>
          ) : isLowStock ? (
            <Badge variant="warning" className="rounded-md px-2 py-0.5 shadow-xs">
              Only {product.stock} left
            </Badge>
          ) : (
            <Badge variant="success" className="rounded-md px-2 py-0.5 shadow-xs">
              In Stock
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col justify-between gap-2 px-4 pt-3.5 pb-3">
        <div className="space-y-1">
          <h3 className="line-clamp-1 text-sm font-semibold tracking-tight text-foreground">
            {product.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        </div>

        <p className="pt-1 text-base font-bold tracking-tight tabular-nums text-foreground">
          {formatCurrency(product.price)}
        </p>
      </CardContent>

      <CardFooter className="px-4 pt-0 pb-4">
        <Button
          disabled={isOutOfStock || isAdding}
          onClick={() => onAddToCart(product)}
          className="h-9 w-full rounded-lg text-xs font-semibold tracking-wide"
        >
          <ShoppingCart className="size-3.5" />
          {isOutOfStock
            ? 'Out of Stock'
            : isAdding
              ? 'Adding...'
              : 'Add to Cart'}
        </Button>
      </CardFooter>
    </Card>
  );
}
