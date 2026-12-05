import { ArrowRight, Calendar, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { APP_ROUTES } from '@/constants/routes';
import type { Order, OrderStatus } from '@/types/order.types';
import { formatCurrency, formatDateTime } from '@/utils/format-currency';

interface OrderCardProps {
  order: Order;
}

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

export function OrderCard({ order }: OrderCardProps) {
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Card className="py-5 transition-all duration-200 hover:border-primary/30 hover:shadow-sm">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 pb-3">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </CardTitle>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5" />
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <Badge variant={STATUS_VARIANTS[order.status]} className="capitalize">
          {order.status}
        </Badge>
      </CardHeader>

      <CardContent className="pb-4">
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/35 px-3.5 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Package className="size-4" />
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </span>
          <span className="text-base font-bold tabular-nums text-foreground">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </CardContent>

      <CardFooter className="justify-end pt-0">
        <Button variant="outline" size="sm" asChild>
          <Link to={APP_ROUTES.getOrderDetailPath(order.id)}>
            View Details
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
