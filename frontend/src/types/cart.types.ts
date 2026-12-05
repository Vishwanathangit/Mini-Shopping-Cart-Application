export interface CartProductSummary {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  subtotal: number;
  product: CartProductSummary;
}

export interface Cart {
  id: string;
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
}

export interface CartResponse {
  cart: Cart;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartRequest {
  quantity: number;
}
