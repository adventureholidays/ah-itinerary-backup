import { supabase } from "./supabase";
import type { Itinerary, Keyword } from "@/types/itinerary";

// ─────────────────────────────────────────────
// Types (unchanged)
// ─────────────────────────────────────────────

export type ItineraryRegion = "DOM" | "INTL";
export type ItineraryGroupType = "FIT" | "SCH" | "CLG" | "COR" | "CPL" | "GD";

export const REGIONS: ItineraryRegion[] = ["DOM", "INTL"];
export const GROUP_TYPES: ItineraryGroupType[] = ["FIT", "SCH", "CLG", "COR", "CPL", "GD"];

export interface CounterEntry {
  key: string;
  region: ItineraryRegion;
  groupType: ItineraryGroupType;
  current: number;
  next: number;
}

/** Light projection used for list views — excludes the heavy jsonb/text
 *  columns (day_plans, pricing_slots, notes, terms_conditions, etc.) that
 *  drive up egress when the whole table is loaded just to render a list. */
export type ItineraryListItem = Pick<
  Itinerary,
  | "id" | "itineraryCode" | "clientName" | "clientNumber"
  | "consultantName" | "consultantNumber" | "quotationDate"
  | "destination" | "duration" | "travelDate" | "groupSize"
  | "createdAt" | "updatedAt"
>;

/** Minimal shape for badge counts / code generation / delete-range preview. */
export interface ItineraryLite {
  id: string;
  itineraryCode: string;
  createdAt: Date;
}

const LIST_COLUMNS =
  "id, itinerary_code, client_name, client_number, consultant_name, " +
  "consultant_number, quotation_date, destination, duration, travel_date, " +
  "group_size, created_at, updated_at";

const SORT_COLUMN_MAP: Record<string, string> = {
  itineraryCode: "itinerary_code",
  clientName: "client_name",
  consultantName: "consultant_name",
  quotationDate: "quotation_date",
  destination: "destination",
  duration: "duration",
  travelDate: "travel_date",
  groupSize: "group_size",
  createdAt: "created_at",
  updatedAt: "updated_at",
};

/** Escape characters that are significant in PostgREST filter syntax. */
const escapeFilterValue = (value: string): string => value.replace(/,/g, "\\,");

// ─────────────────────────────────────────────
// Field mapping helpers
// ─────────────────────────────────────────────

/** Convert a camelCase Itinerary object to snake_case for Supabase insert/update */
const toSnake = (data: Record<string, any>): Record<string, any> => {
  const map: Record<string, string> = {
    itineraryCode: "itinerary_code",
    consultantName: "consultant_name",
    consultantNumber: "consultant_number",
    quotationDate: "quotation_date",
    travelDate: "travel_date",
    transportDetails: "transport_details",
    clientName: "client_name",
    clientNumber: "client_number",
    groupSize: "group_size",
    customHeadings: "custom_headings",
    pricingSlots: "pricing_slots",
    costingNote: "costing_note",
    showDay0: "show_day0",
    dayPlans: "day_plans",
    termsConditions: "terms_conditions",
    cancellationPolicy: "cancellation_policy",
    bankDetails: "bank_details",
    createdAt: "created_at",
    updatedAt: "updated_at",
  };

  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "id") continue; // never send id as a data field
    const snakeKey = map[key] ?? key;
    result[snakeKey] = value instanceof Date ? value.toISOString() : value;
  }
  return result;
};

/** Convert a snake_case Supabase row to camelCase Itinerary */
const toCamel = (row: Record<string, any>): any => {
  const map: Record<string, string> = {
    itinerary_code: "itineraryCode",
    consultant_name: "consultantName",
    consultant_number: "consultantNumber",
    quotation_date: "quotationDate",
    travel_date: "travelDate",
    transport_details: "transportDetails",
    client_name: "clientName",
    client_number: "clientNumber",
    group_size: "groupSize",
    custom_headings: "customHeadings",
    pricing_slots: "pricingSlots",
    costing_note: "costingNote",
    show_day0: "showDay0",
    day_plans: "dayPlans",
    terms_conditions: "termsConditions",
    cancellation_policy: "cancellationPolicy",
    bank_details: "bankDetails",
    created_at: "createdAt",
    updated_at: "updatedAt",
  };

  const dateFields = new Set(["created_at", "updated_at", "quotation_date", "travel_date"]);

  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = map[key] ?? key;
    result[camelKey] = dateFields.has(key) && value ? new Date(value) : value;
  }
  return result;
};

/** Convert a snake_case keyword row to camelCase */
const keywordToCamel = (row: Record<string, any>): any => {
  const map: Record<string, string> = {
    day_title: "dayTitle",
    created_at: "createdAt",
    updated_at: "updatedAt",
  };
  const dateFields = new Set(["created_at", "updated_at"]);

  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = map[key] ?? key;
    result[camelKey] = dateFields.has(key) && value ? new Date(value) : value;
  }
  return result;
};

/** Convert a camelCase keyword to snake_case for Supabase */
const keywordToSnake = (data: Record<string, any>): Record<string, any> => {
  const map: Record<string, string> = {
    dayTitle: "day_title",
    createdAt: "created_at",
    updatedAt: "updated_at",
  };
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "id") continue;
    const snakeKey = map[key] ?? key;
    result[snakeKey] = value instanceof Date ? value.toISOString() : value;
  }
  return result;
};

// ─────────────────────────────────────────────
// In-memory keyword cache
// ─────────────────────────────────────────────

let keywordsCache: Keyword[] | null = null;

const clearKeywordsCache = () => {
  keywordsCache = null;
};

// ─────────────────────────────────────────────
// Counters
// ─────────────────────────────────────────────

export const getCounters = async (): Promise<CounterEntry[]> => {
  const year = new Date().getFullYear().toString().slice(-2);
  const entries: CounterEntry[] = [];

  for (const region of REGIONS) {
    for (const groupType of GROUP_TYPES) {
      const counterKey = `AH${year}-${region}-${groupType}`;

      const { data } = await supabase
        .from("counters")
        .select("count")
        .eq("key", counterKey)
        .single();

      const current = data?.count ?? 0;
      entries.push({
        key: counterKey,
        region,
        groupType,
        current,
        next: current + 1,
      });
    }
  }

  return entries;
};

export const setCounter = async (counterKey: string, nextValue: number): Promise<void> => {
  const { error } = await supabase
    .from("counters")
    .upsert({ key: counterKey, count: nextValue - 1, updated_at: new Date().toISOString() });
  if (error) throw error;
};

// ─────────────────────────────────────────────
// generateItineraryCode — uses RPC for atomicity
// ─────────────────────────────────────────────

export const generateItineraryCode = async (
  region: ItineraryRegion = "DOM",
  groupType: ItineraryGroupType = "FIT"
): Promise<string> => {
  const year = new Date().getFullYear().toString().slice(-2);
  const prefix = `AH${year}-${region}-${groupType}-`;
  const counterKey = `AH${year}-${region}-${groupType}`;

  const { data, error } = await supabase.rpc("increment_counter", {
    counter_key: counterKey,
  });
  if (error) throw error;

  const nextNumber = data as number;
  return `${prefix}${String(nextNumber).padStart(3, "0")}`;
};

const syncCounterIfHigher = async (
  counterKey: string,
  codeNumber: number
): Promise<void> => {
  // Read current value
  const { data } = await supabase
    .from("counters")
    .select("count")
    .eq("key", counterKey)
    .single();

  const current = data?.count ?? 0;
  if (codeNumber > current) {
    await supabase
      .from("counters")
      .upsert({ key: counterKey, count: codeNumber, updated_at: new Date().toISOString() });
  }
};

// ─────────────────────────────────────────────
// Itinerary CRUD with pagination
// ─────────────────────────────────────────────

const ITINERARIES_PAGE_SIZE = 50;

/** Light-column paginated fetch — used by the Dashboard's full-dataset cache. */
export const getItineraries = async (
  pageOffset?: number
): Promise<{ itineraries: ItineraryListItem[]; lastDoc: number | null }> => {
  const from = pageOffset ?? 0;
  const to = from + ITINERARIES_PAGE_SIZE - 1;

  const { data, error } = await supabase
    .from("itineraries")
    .select(LIST_COLUMNS)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;

  const itineraries = (data ?? []).map(toCamel) as ItineraryListItem[];

  // If we got a full page, there may be more
  const newLastDoc =
    itineraries.length === ITINERARIES_PAGE_SIZE ? from + ITINERARIES_PAGE_SIZE : null;

  return { itineraries, lastDoc: newLastDoc };
};

export interface ItinerariesPageParams {
  page: number;
  pageSize: number;
  searchTerm?: string;
  category?: "ALL" | "DOM" | "INTL";
  groupType?: "ALL" | ItineraryGroupType;
  sortKey?: string;
  sortDir?: "asc" | "desc";
}

/** True server-side pagination for the Management table — fetches only the
 *  rows for the requested page (light columns only), never the whole table. */
export const getItinerariesPage = async (
  params: ItinerariesPageParams
): Promise<{ items: ItineraryListItem[]; totalCount: number }> => {
  const { page, pageSize, searchTerm, category, groupType, sortKey, sortDir } = params;

  let query = supabase.from("itineraries").select(LIST_COLUMNS, { count: "exact" });

  if (searchTerm && searchTerm.trim()) {
    const term = escapeFilterValue(searchTerm.trim());
    query = query.or(
      `client_name.ilike.%${term}%,destination.ilike.%${term}%,` +
      `itinerary_code.ilike.%${term}%,consultant_name.ilike.%${term}%`
    );
  }

  if (category && category !== "ALL") {
    query = query.ilike("itinerary_code", `%${category}%`);
  }

  if (groupType && groupType !== "ALL") {
    query = query.ilike("itinerary_code", `%-${groupType}-%`);
  }

  const sortColumn = SORT_COLUMN_MAP[sortKey ?? "quotationDate"] ?? "quotation_date";
  query = query.order(sortColumn, { ascending: sortDir === "asc" });

  const from = page * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await query.range(from, to);

  if (error) throw error;

  return {
    items: (data ?? []).map(toCamel) as ItineraryListItem[],
    totalCount: count ?? 0,
  };
};

/** Fetches only id/code/createdAt for every itinerary — used for the region
 *  and group-type badge counts and for sequential code generation, both of
 *  which need to see every row but never need the heavy jsonb columns. */
export const getAllItinerariesLite = async (): Promise<ItineraryLite[]> => {
  const all: ItineraryLite[] = [];
  let from = 0;
  const chunkSize = 1000;

  for (;;) {
    const { data, error } = await supabase
      .from("itineraries")
      .select("id, itinerary_code, created_at")
      .range(from, from + chunkSize - 1);

    if (error) throw error;
    const chunk = (data ?? []).map(toCamel) as ItineraryLite[];
    all.push(...chunk);
    if (chunk.length < chunkSize) break;
    from += chunkSize;
  }

  return all;
};

/** Full-column fetch of every itinerary — expensive, so only call this for
 *  explicit bulk operations (Export, Delete All), never on page load. */
export const getAllItinerariesFull = async (): Promise<Itinerary[]> => {
  const all: Itinerary[] = [];
  let from = 0;
  const chunkSize = ITINERARIES_PAGE_SIZE;

  for (;;) {
    const { data, error } = await supabase
      .from("itineraries")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + chunkSize - 1);

    if (error) throw error;
    const chunk = (data ?? []).map(toCamel) as Itinerary[];
    all.push(...chunk);
    if (chunk.length < chunkSize) break;
    from += chunkSize;
  }

  return all;
};

export const getItinerary = async (id: string): Promise<Itinerary | null> => {
  const { data, error } = await supabase
    .from("itineraries")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // not found
    throw error;
  }
  return toCamel(data) as Itinerary;
};

export const createItinerary = async (
  data: Omit<Itinerary, "id" | "createdAt" | "updatedAt">
): Promise<string> => {
  const now = new Date().toISOString();
  const row = { ...toSnake(data as any), created_at: now, updated_at: now };

  const { data: inserted, error } = await supabase
    .from("itineraries")
    .insert(row)
    .select("id")
    .single();

  if (error) throw error;
  return inserted!.id;
};

export const updateItinerary = async (
  id: string,
  data: Partial<Itinerary>
): Promise<void> => {
  const row = { ...toSnake(data as any), updated_at: new Date().toISOString() };

  const { error } = await supabase
    .from("itineraries")
    .update(row)
    .eq("id", id);

  if (error) throw error;
};

export const deleteItinerary = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from("itineraries")
    .delete()
    .eq("id", id);

  if (error) throw error;
};

export const bulkUpdateTermsConditions = async (newTerms: string): Promise<number> => {
  const { data, error } = await supabase
    .from("itineraries")
    .update({ terms_conditions: newTerms, updated_at: new Date().toISOString() })
    .not("id", "is", null)
    .select("id");

  if (error) throw error;
  return data?.length ?? 0;
};

export const bulkUpdateCancellationPolicy = async (newPolicy: string): Promise<number> => {
  const { data, error } = await supabase
    .from("itineraries")
    .update({ cancellation_policy: newPolicy, updated_at: new Date().toISOString() })
    .not("id", "is", null)
    .select("id");

  if (error) throw error;
  return data?.length ?? 0;
};

export const duplicateItinerary = async (
  id: string,
  overrides?: Partial<Pick<Itinerary, "itineraryCode" | "clientName">>
): Promise<string> => {
  const original = await getItinerary(id);
  if (!original) throw new Error("Itinerary not found");

  const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = original;

  if (overrides?.itineraryCode !== undefined) {
    const code = overrides.itineraryCode;
    const seqMatch = code.match(/^([A-Z]+\d+-[A-Z]+-[A-Z]+)-(\d+)$/i);
    if (seqMatch) {
      const counterKey = seqMatch[1];
      const codeNumber = parseInt(seqMatch[2], 10);
      await syncCounterIfHigher(counterKey, codeNumber);
    }

    return createItinerary({
      ...rest,
      itineraryCode: code,
      clientName: overrides.clientName ?? `${rest.clientName} (Copy)`,
    });
  }

  const newCode = await generateItineraryCode();
  return createItinerary({
    ...rest,
    itineraryCode: newCode,
    clientName: `${rest.clientName} (Copy)`,
  });
};

// ─────────────────────────────────────────────
// Keywords with in-memory cache
// ─────────────────────────────────────────────

export const getKeywords = async (): Promise<Keyword[]> => {
  if (keywordsCache) return keywordsCache;

  const { data, error } = await supabase
    .from("keywords")
    .select("*")
    .order("keyword", { ascending: true });

  if (error) throw error;

  keywordsCache = (data ?? []).map(keywordToCamel) as Keyword[];
  return keywordsCache;
};

export const getKeyword = async (id: string): Promise<Keyword | null> => {
  const { data, error } = await supabase
    .from("keywords")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return keywordToCamel(data) as Keyword;
};

export const searchKeywords = async (searchTerm: string): Promise<Keyword[]> => {
  const keywords = await getKeywords();
  const term = searchTerm.toLowerCase();
  return keywords.filter((k) => k.keyword.toLowerCase().includes(term));
};

export const createKeyword = async (
  data: Omit<Keyword, "id" | "createdAt" | "updatedAt">
): Promise<string> => {
  // Check for duplicates
  const { data: existing } = await supabase
    .from("keywords")
    .select("id")
    .eq("keyword", data.keyword)
    .limit(1);

  if (existing && existing.length > 0) {
    throw new Error("Keyword already exists");
  }

  const now = new Date().toISOString();
  const row = { ...keywordToSnake(data as any), created_at: now, updated_at: now };

  const { data: inserted, error } = await supabase
    .from("keywords")
    .insert(row)
    .select("id")
    .single();

  if (error) throw error;
  clearKeywordsCache();
  return inserted!.id;
};

export const updateKeyword = async (
  id: string,
  data: Partial<Keyword>
): Promise<void> => {
  const row = { ...keywordToSnake(data as any), updated_at: new Date().toISOString() };

  const { error } = await supabase
    .from("keywords")
    .update(row)
    .eq("id", id);

  if (error) throw error;
  clearKeywordsCache();
};

export const deleteKeyword = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from("keywords")
    .delete()
    .eq("id", id);

  if (error) throw error;
  clearKeywordsCache();
};
