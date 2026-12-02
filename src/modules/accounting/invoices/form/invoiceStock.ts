/** Shared warehouse budget for sale invoice lines + consumables. */

export const addStockUsage = (
  map: Map<string, number>,
  productId: string,
  quantity: number,
) => {
  if (!productId) return;
  map.set(productId, (map.get(productId) ?? 0) + Math.max(0, quantity || 0));
};

export const usageFromLines = (
  items: { id: string; quantity?: number; isService?: boolean }[],
  consumables: { id: string; quantity?: number }[] = [],
) => {
  const map = new Map<string, number>();
  for (const item of items) {
    if (item.isService) continue;
    addStockUsage(map, item.id, item.quantity ?? 0);
  }
  for (const line of consumables) {
    addStockUsage(map, line.id, line.quantity ?? 0);
  }
  return map;
};

/** Edit: warehouse already excludes this invoice → base = warehouse + reserved on load. Create: reserved empty. */
export const buildStockBase = (
  warehouseByProductId: Map<string, number>,
  reservedByProductId: Map<string, number>,
) => {
  const base = new Map<string, number>();
  const ids = new Set([
    ...warehouseByProductId.keys(),
    ...reservedByProductId.keys(),
  ]);
  for (const id of ids) {
    base.set(
      id,
      (warehouseByProductId.get(id) ?? 0) + (reservedByProductId.get(id) ?? 0),
    );
  }
  return base;
};

/** Max quantity allowed on one row given shared pool. */
export const rowStockCap = (
  stockBase: Map<string, number>,
  productId: string,
  thisQuantity: number,
  totalUsedForProduct: number,
) =>
  Math.max(
    0,
    (stockBase.get(productId) ?? 0) -
      (totalUsedForProduct - Math.max(0, thisQuantity || 0)),
  );
