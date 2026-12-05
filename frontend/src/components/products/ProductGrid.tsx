import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/types/product.types';

interface ProductGridProps {
  products: Product[];
  addingProductId: string | null;
  onAddToCart: (product: Product) => void;
}

export function ProductGrid({
  products,
  addingProductId,
  onAddToCart,
}: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isAdding={addingProductId === product.id}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
