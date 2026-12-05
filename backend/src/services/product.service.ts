import { count, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '../config/database';
import { products } from '../database/schema';
import type {
  PaginatedProducts,
  ProductDto,
  ProductQueryParams,
} from '../types/product.types';
import { AppError } from '../utils/app-error';

function toProductDto(product: typeof products.$inferSelect): ProductDto {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    imageUrl: product.imageUrl,
    stock: product.stock,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export async function listProducts(
  params: ProductQueryParams
): Promise<PaginatedProducts> {
  const trimmedSearch = params.search?.trim();
  const escapedSearch = trimmedSearch
    ? trimmedSearch.replace(/[\\%_]/g, (char) => `\\${char}`)
    : undefined;
  const searchPattern = escapedSearch ? `%${escapedSearch}%` : undefined;

  const whereClause = searchPattern
    ? or(
        ilike(products.name, searchPattern),
        ilike(products.description, searchPattern)
      )
    : undefined;

  const [countResult, rows] = await Promise.all([
    db.select({ total: count() }).from(products).where(whereClause),
    db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(params.limit)
      .offset((params.page - 1) * params.limit),
  ]);

  const total = Number(countResult[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / params.limit));

  return {
    items: rows.map(toProductDto),
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages,
    },
  };
}

export async function getProductById(productId: string): Promise<ProductDto> {
  const product = await db.query.products.findFirst({
    where: eq(products.id, productId),
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return toProductDto(product);
}
