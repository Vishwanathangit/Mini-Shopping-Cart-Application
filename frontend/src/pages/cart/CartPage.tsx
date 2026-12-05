import { useEffect, useState } from 'react';
import { ArrowRight, ShoppingBag, ShoppingCart, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CartItem } from '@/components/cart/CartItem';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { APP_ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { orderService } from '@/services/order.service';
import { useCartStore } from '@/stores/cart.store';
import type { CartItem as CartItemType } from '@/types/cart.types';
import { parseApiError } from '@/utils/error-handler';
import { formatCurrency } from '@/utils/format-currency';

export function CartPage() {
  useDocumentTitle('Shopping Cart');
  const navigate = useNavigate();

  const {
    items,
    itemCount,
    totalAmount,
    isLoading,
    isMutating,
    error,
    fetchCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  const [itemToRemove, setItemToRemove] = useState<CartItemType | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmCheckoutOpen, setConfirmCheckoutOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    void fetchCart().catch(() => {
      // Error state is managed by cart store.
    });
  }, [fetchCart]);

  const hasStockIssue = items.some(
    (item) => item.product.stock <= 0 || item.quantity > item.product.stock
  );

  const handleUpdateQuantity = async (
    itemId: string,
    quantity: number
  ): Promise<void> => {
    try {
      await updateQuantity(itemId, quantity);
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.message);
    }
  };

  const handleConfirmRemove = async (): Promise<void> => {
    if (!itemToRemove) return;
    try {
      await removeItem(itemToRemove.id);
      toast.success(`Removed "${itemToRemove.product.name}" from cart`);
      setItemToRemove(null);
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.message);
    }
  };

  const handleConfirmClear = async (): Promise<void> => {
    try {
      await clearCart();
      toast.success('Cart cleared');
      setConfirmClearOpen(false);
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.message);
    }
  };

  const handleCheckout = async (): Promise<void> => {
    setIsPlacingOrder(true);
    try {
      const order = await orderService.createOrder();
      await fetchCart();
      setConfirmCheckoutOpen(false);
      toast.success('Order placed successfully!');
      navigate(APP_ROUTES.getOrderDetailPath(order.id));
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.message);
      setConfirmCheckoutOpen(false);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shopping Cart"
        description="Review your items, adjust quantities, and proceed to checkout."
        actions={
          items.length > 0 ? (
            <Button
              variant="outline"
              size="sm"
              disabled={isMutating || isPlacingOrder}
              onClick={() => setConfirmClearOpen(true)}
            >
              <Trash2 className="size-4" />
              Clear Cart
            </Button>
          ) : undefined
        }
      />

      {isLoading ? (
        <LoadingState variant="list" count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchCart()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="size-6" />}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet. Explore our catalog to get started."
          action={
            <Button asChild>
              <Link to={APP_ROUTES.PRODUCTS}>
                <ShoppingBag className="size-4" />
                Browse Products
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                disabled={isMutating || isPlacingOrder}
                onUpdateQuantity={(id, qty) =>
                  void handleUpdateQuantity(id, qty)
                }
                onRemove={(target) => setItemToRemove(target)}
              />
            ))}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Items ({itemCount})
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-success">Free</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-base font-bold">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
                {hasStockIssue ? (
                  <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    One or more items exceed available stock. Please adjust
                    quantities before checkout.
                  </p>
                ) : null}
              </CardContent>
              <CardFooter className="flex flex-col gap-2">
                <Button
                  className="w-full"
                  size="lg"
                  disabled={isMutating || isPlacingOrder || hasStockIssue}
                  onClick={() => setConfirmCheckoutOpen(true)}
                >
                  {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                  <ArrowRight className="size-4" />
                </Button>
                <Button variant="ghost" className="w-full" asChild>
                  <Link to={APP_ROUTES.PRODUCTS}>Continue Shopping</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(itemToRemove)}
        onOpenChange={(open) => {
          if (!open) setItemToRemove(null);
        }}
        title="Remove item from cart?"
        description={
          itemToRemove
            ? `Remove "${itemToRemove.product.name}" from your shopping cart?`
            : ''
        }
        confirmLabel="Remove"
        variant="destructive"
        isLoading={isMutating}
        onConfirm={handleConfirmRemove}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="Clear your shopping cart?"
        description="This will remove all items from your cart. You can always add them again later."
        confirmLabel="Clear Cart"
        variant="destructive"
        isLoading={isMutating}
        onConfirm={handleConfirmClear}
      />

      <ConfirmDialog
        open={confirmCheckoutOpen}
        onOpenChange={setConfirmCheckoutOpen}
        title="Confirm your order"
        description={`Place this order for ${itemCount} ${
          itemCount === 1 ? 'item' : 'items'
        } totaling ${formatCurrency(totalAmount)}?`}
        confirmLabel="Place Order"
        isLoading={isPlacingOrder}
        onConfirm={handleCheckout}
      />
    </div>
  );
}
