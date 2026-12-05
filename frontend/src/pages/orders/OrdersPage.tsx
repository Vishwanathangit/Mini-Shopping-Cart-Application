import { useEffect, useState } from 'react';
import { Package, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { OrderCard } from '@/components/orders/OrderCard';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { orderService } from '@/services/order.service';
import type { Order } from '@/types/order.types';
import { parseApiError } from '@/utils/error-handler';

export function OrdersPage() {
  useDocumentTitle('Orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function fetchOrders() {
      try {
        const data = await orderService.getOrders();
        if (!isCancelled) {
          setOrders(data);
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

    void fetchOrders();

    return () => {
      isCancelled = true;
    };
  }, [retryCount]);

  const handleRetry = (): void => {
    setIsLoading(true);
    setError(null);
    setRetryCount((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order History"
        description="Track your past purchases and view itemized receipts."
      />

      {isLoading ? (
        <LoadingState variant="list" count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title="No orders yet"
          description="Once you place an order from your cart, it will appear here."
          action={
            <Button asChild>
              <Link to={APP_ROUTES.PRODUCTS}>
                <ShoppingBag className="size-4" />
                Start Shopping
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
