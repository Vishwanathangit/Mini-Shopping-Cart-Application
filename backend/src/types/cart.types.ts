export interface CartProductSummary {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
}

export interface CartItemDto {
  id: string;
  productId: string;
  quantity: number;
  subtotal: number;
  product: CartProductSummary;
}

export interface CartDto {
  id: string;
  items: CartItemDto[];
  itemCount: number;
  totalAmount: number;
}

export interface AddCartItemInput {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}
