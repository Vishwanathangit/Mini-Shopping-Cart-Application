import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ERROR_CODES } from '@/constants/error-codes';
import { APP_ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { orderIdParamSchema } from '@/schemas/order.schema';
import { orderService } from '@/services/order.service';
import type { Order, OrderStatus } from '@/types/order.types';
import { parseApiError } from '@/utils/error-handler';
import { formatCurrency, formatDateTime } from '@/utils/format-currency';

const STATUS_VARIANTS: Record<
  OrderStatus,
  'default' | 'secondary' | 'destructive' | 'success' | 'warning'
> = {
  pending: 'warning',
  confirmed: 'default',
  shipped: 'secondary',
  delivered: 'success',
  cancelled: 'destructive',
};

export function OrderDetailPage() {
  useDocumentTitle('Order Details');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const parsedParam = orderIdParamSchema.safeParse({ id });
  const validOrderId = parsedParam.success ? parsedParam.data.id : null;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(validOrderId));
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!validOrderId) {
      return;
    }

    const orderId = validOrderId;
    let isCancelled = false;

    async function fetchOrder() {
      try {
        const data = await orderService.getOrderById(orderId);
        if (!isCancelled) {
          setOrder(data);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          const parsed = parseApiError(err);
          if (parsed.code === ERROR_CODES.FORBIDDEN) {
            navigate(APP_ROUTES.FORBIDDEN, { replace: true });
            return;
          }
          if (parsed.code === ERROR_CODES.NOT_FOUND) {
            navigate(APP_ROUTES.NOT_FOUND, { replace: true });
            return;
          }
          setError(parsed.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchOrder();

    return () => {
      isCancelled = true;
    };
  }, [validOrderId, navigate, retryCount]);

  const handleRetry = (): void => {
    setIsLoading(true);
    setError(null);
    setRetryCount((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Details"
        description={order ? `Order ID: ${order.id}` : 'View order summary'}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to={APP_ROUTES.ORDERS}>
              <ArrowLeft className="size-4" />
              Back to Orders
            </Link>
          </Button>
        }
      />

      {!validOrderId ? (
        <ErrorState message="Invalid order ID format." />
      ) : isLoading ? (
        <LoadingState label="Loading order details..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : order ? (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CheckCircle2 className="size-5 text-success" />
                  Order #{order.id.slice(0, 8).toUpperCase()}
                </CardTitle>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="size-4" />
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>
              <Badge
                variant={STATUS_VARIANTS[order.status]}
                className="px-3 py-1 text-sm capitalize"
              >
                {order.status}
              </Badge>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-3 sm:hidden">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border bg-muted/25 p-3.5"
                  >
                    <p className="font-medium text-foreground">
                      {item.productName}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {formatCurrency(item.unitPrice)} × {item.quantity}
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-foreground">
                          {item.productName}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatCurrency(item.subtotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              <div className="flex items-center justify-between pt-2 text-lg font-bold">
                <span>Order Total</span>
                <span className="tabular-nums">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
