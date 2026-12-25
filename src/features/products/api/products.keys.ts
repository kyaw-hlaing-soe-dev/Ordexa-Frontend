export const productsKeys = {
  all: (businessId: string) => ['businesses', businessId, 'products'] as const,
  list: (businessId: string) => ['businesses', businessId, 'products', 'list'] as const,
  categories: (businessId: string) => ['businesses', businessId, 'products', 'categories'] as const,
  inventory: (businessId: string, warehouseId?: string) =>
    ['businesses', businessId, 'inventory', warehouseId ?? 'all'] as const,
  warehouses: (businessId: string) => ['businesses', businessId, 'warehouses'] as const,
}
