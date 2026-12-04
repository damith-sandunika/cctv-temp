import type { ServiceTicket } from '../types/ticket';
import type { InventoryProduct, StockStatus } from '../types/inventory';
import type { ProductRequest, ProductRequestItem } from '../types/productRequest';
import type { TechnicianReport } from '../types/technician';

const formatTs = (val?: string): string =>
  val ? val.replace('T', ' ').substring(0, 16) : new Date().toISOString().replace('T', ' ').substring(0, 16);

const safeParseArray = <T>(raw?: string): T[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const mapTicketFromApi = (raw: Record<string, unknown>): ServiceTicket => ({
  ...(raw as unknown as ServiceTicket),
  id: String(raw.id),
  createdAt: formatTs(raw.createdAt as string | undefined),
  updatedAt: formatTs(raw.updatedAt as string | undefined),
});

export const mapProductFromApi = (raw: Record<string, unknown>): InventoryProduct => {
  const stock = Number(raw.currentStock ?? 0);
  const limit = Number(raw.thresholdLimit ?? 5);
  const status: StockStatus = stock <= 0 ? 'OUT_OF_STOCK' : stock <= limit ? 'LOW_STOCK' : 'IN_STOCK';
  return {
    ...(raw as unknown as InventoryProduct),
    id: String(raw.id),
    currentStock: stock,
    thresholdLimit: limit,
    unitPrice: Number(raw.unitPrice ?? 0),
    status,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
  };
};

export const mapRequestFromApi = (raw: Record<string, unknown>): ProductRequest => ({
  ...(raw as unknown as ProductRequest),
  id: String(raw.id),
  items: Array.isArray(raw.items)
    ? (raw.items as ProductRequestItem[])
    : safeParseArray<ProductRequestItem>(raw.requestedItemsJson as string | undefined),
  reviewedAt: raw.reviewedAt ? formatTs(raw.reviewedAt as string) : undefined,
  createdAt: formatTs(raw.createdAt as string | undefined),
});

export const mapReportFromApi = (raw: Record<string, unknown>): TechnicianReport => ({
  ...(raw as unknown as TechnicianReport),
  id: String(raw.id),
  ticketId: String(raw.ticketId ?? ''),
  partsUsed: Array.isArray(raw.partsUsed)
    ? (raw.partsUsed as TechnicianReport['partsUsed'])
    : safeParseArray(raw.partsUsedJson as string | undefined),
  createdAt: formatTs(raw.createdAt as string | undefined),
});
