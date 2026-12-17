// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface GetProductInput {
  barcode: string;
}
export interface GetProductOutput {
  product: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    kind: "food" | "care" | "supplement" | "__unknown__";
    headline: string | null;
    summary: string | null;
    irish: boolean;
    servingSize: string | null;
    nutritionPer100: {
      label: string;
      value: number;
      unit: string;
    }[];
    flagged: {
      name: string;
      concern: "low" | "moderate" | "high" | "__unknown__";
      note: string;
    }[];
    ingredients: string | null;
    webUrl: string;
  } | null;
  reason: ("not_found" | "network_error" | "__unknown__") | null;
}
export function getProduct(input: GetProductInput): Promise<GetProductOutput> {
  const { barcode, ...rest } = input;
  return api.get<GetProductOutput>(`/api/public/app/product/${encodeURIComponent(String(barcode))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"product":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"kind":{"enum":["food","care","supplement"]},"flagged":{"items":{"props":{"concern":{"enum":["low","moderate","high"]}}}}}}}},"reason":{"anyOf":{"string":{"enum":["not_found","network_error"]}}}}}) as GetProductOutput);
}

export interface GetSwapsInput {
  barcode: string;
}
export interface GetSwapsOutput {
  swaps: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    gain: number;
    reasons: string[];
    cautions: string[];
  }[];
}
export function getSwaps(input: GetSwapsInput): Promise<GetSwapsOutput> {
  const { barcode, ...rest } = input;
  return api.get<GetSwapsOutput>(`/api/public/app/swaps/${encodeURIComponent(String(barcode))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"swaps":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}) as GetSwapsOutput);
}

export interface SearchProductsInput {
  query: string;
}
export interface SearchProductsOutput {
  products: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  }[];
}
export function searchProducts(input: SearchProductsInput): Promise<SearchProductsOutput> {
  return api.get<SearchProductsOutput>(`/api/public/app/search` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"products":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}) as SearchProductsOutput);
}
