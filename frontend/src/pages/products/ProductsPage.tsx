import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { APP_ROUTES } from '@/constants/routes';
import { useDebounce } from '@/hooks/use-debounce';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { productService } from '@/services/product.service';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import type { Pagination } from '@/types/api.types';
import type { Product } from '@/types/product.types';
import { parseApiError } from '@/utils/error-handler';

const DEFAULT_PAGE_LIMIT = 8;
const MAX_PAGE_LIMIT = 50;
const SEARCH_DEBOUNCE_MS = 450;

function parsePositiveInt(
  raw: string | null,
  fallback: number,
  max?: number
): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  if (max !== undefined && parsed > max) {
    return max;
  }
  return parsed;
}

export function ProductsPage() {
  useDocumentTitle('Products');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const addItem = useCartStore((state) => state.addItem);

  const currentPage = parsePositiveInt(searchParams.get('page'), 1);
  const currentLimit = parsePositiveInt(
    searchParams.get('limit'),
    DEFAULT_PAGE_LIMIT,
    MAX_PAGE_LIMIT
  );
  const urlSearch = searchParams.get('search')?.trim() ?? '';

  // Keep draft tied to the URL search it originated from so browser Back/Forward updates the input cleanly.
  const [searchDraft, setSearchDraft] = useState({
    value: urlSearch,
    syncedUrlSearch: urlSearch,
  });

  const inputValue =
    searchDraft.syncedUrlSearch === urlSearch ? searchDraft.value : urlSearch;
  const debouncedInput = useDebounce(inputValue, SEARCH_DEBOUNCE_MS);

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: currentPage,
    limit: currentLimit,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const trimmed = debouncedInput.trim();
    if (inputValue !== debouncedInput || trimmed === urlSearch) {
      return;
    }

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set('search', trimmed);
        } else {
          next.delete('search');
        }
        next.delete('page');
        return next;
      },
      { replace: false }
    );
  }, [debouncedInput, inputValue, urlSearch, setSearchParams]);

  useEffect(() => {
    let isCancelled = false;

    async function fetchProducts() {
      try {
        const response = await productService.getProducts({
          page: currentPage,
          limit: currentLimit,
          search: urlSearch || undefined,
        });
        if (!isCancelled) {
          setProducts(response.items);
          setPagination(response.pagination);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          const parsed = parseApiError(err);
          setError(parsed.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchProducts();

    return () => {
      isCancelled = true;
    };
  }, [currentPage, currentLimit, urlSearch, retryCount]);

  const handleRetry = (): void => {
    setIsLoading(true);
    setError(null);
    setRetryCount((prev) => prev + 1);
  };

  const handlePageChange = (nextPage: number): void => {
    setIsLoading(true);
    setError(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) {
        next.delete('page');
      } else {
        next.set('page', String(nextPage));
      }
      return next;
    });
  };

  const handleSearchChange = (value: string): void => {
    setSearchDraft({ value, syncedUrlSearch: urlSearch });
    if (value.trim() !== urlSearch) {
      setIsLoading(true);
      setError(null);
    }
  };

  const handleClearSearch = (): void => {
    setSearchDraft({ value: '', syncedUrlSearch: '' });
    if (urlSearch !== '') {
      setIsLoading(true);
      setError(null);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('search');
        next.delete('page');
        return next;
      });
    }
  };

  const handleAddToCart = async (product: Product): Promise<void> => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart');
      navigate(APP_ROUTES.LOGIN, { state: { from: APP_ROUTES.PRODUCTS } });
      return;
    }

    setAddingProductId(product.id);
    try {
      await addItem({ productId: product.id, quantity: 1 });
      toast.success(`Added "${product.name}" to your cart`);
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.message);
    } finally {
      setAddingProductId(null);
    }
  };

  const isDebouncing = inputValue.trim() !== urlSearch;
  const showLoading = isLoading || isDebouncing;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Home <span className="mx-1.5">/</span> All Products
          </p>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              All Products
            </h1>
            {!showLoading && !error ? (
              <span className="text-sm text-muted-foreground">
                {pagination.total}{' '}
                {pagination.total === 1 ? 'product' : 'products'}
              </span>
            ) : null}
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          {showLoading && inputValue ? (
            <Loader2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-primary" />
          ) : (
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            type="search"
            placeholder="Search products..."
            aria-label="Search products"
            value={inputValue}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="h-10 bg-card pr-9 pl-9"
          />
          {inputValue ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Clear search"
              onClick={handleClearSearch}
              className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
            >
              <X className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      {showLoading ? (
        <LoadingState variant="grid" count={currentLimit} />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            urlSearch
              ? `No products match "${urlSearch}". Try a different search term.`
              : 'There are currently no products available in the catalog.'
          }
          action={
            urlSearch ? (
              <Button variant="outline" onClick={handleClearSearch}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ProductGrid
            products={products}
            addingProductId={addingProductId}
            onAddToCart={(product) => void handleAddToCart(product)}
          />

          {pagination.totalPages > 1 ? (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
              <p className="text-sm text-muted-foreground">
                Showing page {pagination.page} of {pagination.totalPages} (
                {pagination.total} products)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    handlePageChange(Math.max(1, pagination.page - 1))
                  }
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    handlePageChange(
                      Math.min(pagination.totalPages, pagination.page + 1)
                    )
                  }
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
