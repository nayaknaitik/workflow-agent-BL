import { promises as fs } from "node:fs";
import path from "node:path";

export const CATEGORIES = [
  "Order Tracking",
  "Delivery Delay",
  "Refund Request",
  "Product Complaint",
  "Subscription Issue",
  "Payment Failure",
  "General Question",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type StoredQuery = {
  query: string;
  category: Category;
  confidence: number;
  needsHuman: boolean;
  createdAt: string; // ISO
};

type StatsResponse = {
  total: number;
  distribution: Record<Category, number>;
  percentages: Record<Category, number>;
  recent: StoredQuery[];
};

const DEFAULT_CATEGORY: Category = "General Question";

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function normalizeCategory(value: unknown): Category {
  if (typeof value !== "string") return DEFAULT_CATEGORY;
  const match = CATEGORIES.find((c) => c.toLowerCase() === value.toLowerCase());
  return match ?? DEFAULT_CATEGORY;
}

function calculateNeedsHuman(confidence: number): boolean {
  if (!Number.isFinite(confidence)) return true;
  return confidence < 0.6;
}

function emptyDistribution(): Record<Category, number> {
  return Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
}

function storeFilePath() {
  return path.join(process.cwd(), "data", "queries.json");
}

declare global {
  // eslint-disable-next-line no-var
  var __aiCareStore: { initialized: boolean; items: StoredQuery[] } | undefined;
}

function getGlobalStore() {
  if (!globalThis.__aiCareStore) {
    globalThis.__aiCareStore = { initialized: false, items: [] };
  }
  return globalThis.__aiCareStore;
}

async function ensureInitialized() {
  const store = getGlobalStore();
  if (store.initialized) return;
  store.initialized = true;

  const file = storeFilePath();
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      store.items = parsed
        .map((x) => {
          if (!x || typeof x !== "object") return null;
          const obj = x as Record<string, unknown>;
          const query = typeof obj.query === "string" ? obj.query : "";
          const category = normalizeCategory(obj.category);
          const confidence = clamp01(
            typeof obj.confidence === "number" ? obj.confidence : Number(obj.confidence),
          );
          const needsHuman = calculateNeedsHuman(confidence);
          const createdAt =
            typeof obj.createdAt === "string" ? obj.createdAt : new Date().toISOString();
          if (!query) return null;
          return { query, category, confidence, needsHuman, createdAt } satisfies StoredQuery;
        })
        .filter((x): x is StoredQuery => Boolean(x));
    }
  } catch {
    // If file doesn't exist or is invalid, start fresh.
    store.items = [];
  }
}

async function persist() {
  const file = storeFilePath();
  const dir = path.dirname(file);
  await fs.mkdir(dir, { recursive: true });
  const store = getGlobalStore();
  await fs.writeFile(file, JSON.stringify(store.items, null, 2) + "\n", "utf8");
}

export async function addStoredQuery(entry: {
  query: string;
  category: unknown;
  confidence: unknown;
  needsHuman?: boolean;
}) {
  await ensureInitialized();
  const store = getGlobalStore();

  const query = entry.query.trim();
  if (!query) return;

  const category = normalizeCategory(entry.category);
  const confidence = clamp01(
    typeof entry.confidence === "number" ? entry.confidence : Number(entry.confidence),
  );
  const needsHuman = entry.needsHuman ?? calculateNeedsHuman(confidence);

  store.items.push({
    query,
    category,
    confidence,
    needsHuman,
    createdAt: new Date().toISOString(),
  });

  await persist();
}

export async function getStats(): Promise<StatsResponse> {
  await ensureInitialized();
  const store = getGlobalStore();

  const distribution = emptyDistribution();
  for (const item of store.items) {
    distribution[item.category] = (distribution[item.category] ?? 0) + 1;
  }

  const total = store.items.length;
  const percentages = emptyDistribution();
  for (const cat of CATEGORIES) {
    percentages[cat] = total === 0 ? 0 : (distribution[cat] / total) * 100;
  }

  const recent = store.items.slice(-10).reverse();

  return { total, distribution, percentages, recent };
}

export async function getRecent(limit = 10): Promise<StoredQuery[]> {
  await ensureInitialized();
  const store = getGlobalStore();
  return store.items.slice(-limit).reverse();
}

