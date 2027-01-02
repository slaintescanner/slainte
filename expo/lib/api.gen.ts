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

export interface AddTrainingInput {
  day: string;
  workout: string;
  plan?: {
    name: string;
    minutes: number;
    equipment: string;
    warmup: string | null;
    /**
     * @minItems 1
     * @maxItems 20
     */
    exercises: {
      name: string;
      sets: number;
      reps: string;
      rest: string;
      cue: string;
    }[];
  };
}
export interface AddTrainingOutput {
  entry: {
    id: string;
    day: string;
    workout: string;
    status: "planned" | "completed" | "skipped" | "__unknown__";
    notes: string;
    completedAt: string | null;
    plan?: {
      name: string;
      minutes: number;
      equipment: string;
      warmup: string | null;
      /**
       * @minItems 1
       * @maxItems 20
       */
      exercises: {
        name: string;
        sets: number;
        reps: string;
        rest: string;
        cue: string;
      }[];
    } | null;
  };
}
export function addTraining(input: AddTrainingInput): Promise<AddTrainingOutput> {
  return api.post<AddTrainingOutput>(`/api/public/app/training`, input).then((data) => _knownEnums(data, {"props":{"entry":{"props":{"status":{"enum":["planned","completed","skipped"]}}}}}) as AddTrainingOutput);
}

export interface AddWalkPhotoInput {
  walkId: string;
  image: string;
}
export interface AddWalkPhotoOutput {
  id: string;
  walkId: string;
  url: string;
  takenAt: string;
  place: string | null;
}
export function addWalkPhoto(input: AddWalkPhotoInput): Promise<AddWalkPhotoOutput> {
  return api.post<AddWalkPhotoOutput>(`/api/public/app/walk-photos`, input);
}

export interface AllowAiProcessingInput {
  purpose: "label_photos" | "shop_screenshots" | "agent";
  version: number;
}
export interface AllowAiProcessingOutput {
  version: number;
  labelPhotos: boolean;
  shopScreenshots: boolean;
  agent: boolean;
}
export function allowAiProcessing(input: AllowAiProcessingInput): Promise<AllowAiProcessingOutput> {
  return api.post<AllowAiProcessingOutput>(`/api/public/app/ai-consent`, input);
}

export interface AnswerIrishQuestionInput {
  walkId: string;
  answer?: string;
}
export interface AnswerIrishQuestionOutput {
  reveal: {
    wordId: string;
    word: string;
    meaning: string;
    sentence: string;
    english: string;
    correct: boolean;
  } | null;
}
export function answerIrishQuestion(input: AnswerIrishQuestionInput): Promise<AnswerIrishQuestionOutput> {
  return api.put<AnswerIrishQuestionOutput>(`/api/public/app/irish-words`, input);
}

export interface ClearAssistantChatInput {
  memory?: boolean;
}
export interface ClearAssistantChatOutput {
  cleared: boolean;
}
export function clearAssistantChat(input: ClearAssistantChatInput = {}): Promise<ClearAssistantChatOutput> {
  return api.delete<ClearAssistantChatOutput>(`/api/public/app/assistant` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ClearShoppingListInput {
  shop: string;
}
export interface ClearShoppingListOutput {
  cleared: boolean;
}
export function clearShoppingList(input: ClearShoppingListInput): Promise<ClearShoppingListOutput> {
  return api.delete<ClearShoppingListOutput>(`/api/public/app/shopping-list` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ConfirmApplePurchaseOutput {
  isMember: boolean;
}
export function confirmApplePurchase(): Promise<ConfirmApplePurchaseOutput> {
  return api.post<ConfirmApplePurchaseOutput>(`/api/public/app/lifetime`);
}

export interface CreateConversationInput {}
export interface CreateConversationOutput {
  conversation: {
    id: string;
    title: string;
    pinned: boolean;
    archived: boolean;
    lastMessageAt: string | null;
    createdAt: string;
  };
}
export function createConversation(input: CreateConversationInput = {}): Promise<CreateConversationOutput> {
  return api.post<CreateConversationOutput>(`/api/public/app/assistant-chats`, input);
}

export interface DeleteConversationInput {
  id: string;
}
export interface DeleteConversationOutput {
  ok: boolean;
}
export function deleteConversation(input: DeleteConversationInput): Promise<DeleteConversationOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteConversationOutput>(`/api/public/app/assistant-chats/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteMyAccountOutput {
  ok: boolean;
}
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/app/me`);
}

export interface DeleteMyScanInput {
  id: string;
}
export interface DeleteMyScanOutput {
  ok: boolean;
}
export function deleteMyScan(input: DeleteMyScanInput): Promise<DeleteMyScanOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteMyScanOutput>(`/api/public/app/scans/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteRecipeInput {
  id: string;
}
export interface DeleteRecipeOutput {
  ok: boolean;
}
export function deleteRecipe(input: DeleteRecipeInput): Promise<DeleteRecipeOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteRecipeOutput>(`/api/public/app/recipes/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteTrainingInput {
  id: string;
}
export interface DeleteTrainingOutput {
  ok: boolean;
}
export function deleteTraining(input: DeleteTrainingInput): Promise<DeleteTrainingOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteTrainingOutput>(`/api/public/app/training/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteWalkInput {
  id: string;
}
export interface DeleteWalkOutput {
  ok: boolean;
}
export function deleteWalk(input: DeleteWalkInput): Promise<DeleteWalkOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteWalkOutput>(`/api/public/app/walks/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteWalkPhotoInput {
  id: string;
}
export interface DeleteWalkPhotoOutput {
  ok: boolean;
}
export function deleteWalkPhoto(input: DeleteWalkPhotoInput): Promise<DeleteWalkPhotoOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteWalkPhotoOutput>(`/api/public/app/walk-photos/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface FindPlaceInput {
  q: string;
}
export interface FindPlaceOutput {
  places: {
    name: string;
    detail: string;
    lat: number;
    lng: number;
  }[];
  ok: boolean;
}
export function findPlace(input: FindPlaceInput): Promise<FindPlaceOutput> {
  return api.get<FindPlaceOutput>(`/api/public/app/places` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetAiConsentOutput {
  version: number;
  labelPhotos: boolean;
  shopScreenshots: boolean;
  agent: boolean;
}
export function getAiConsent(): Promise<GetAiConsentOutput> {
  return api.get<GetAiConsentOutput>(`/api/public/app/ai-consent`);
}

export interface GetAppLinksOutput {
  privacy: string;
  terms: string;
  contact: string;
  methodology: string;
  resetPassword: string;
}
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/app/links`);
}

export interface GetAssistantChatOutput {
  messages: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    text: string;
    list: {
      shop: string;
      shopName: string;
      count: number;
    } | null;
    at: string;
    blocks?: (
      | {
          type: "recipe";
          title: string;
          minutes: number;
          servings: number;
          ingredients: {
            name: string;
            quantity: number | null;
            unit: string;
          }[];
          steps: string[];
          perServing: {
            kcal: number;
            protein: number;
            carbs: number;
            fat: number;
          };
          source: {
            name: string;
            url: string;
          } | null;
        }
      | {
          type: "workout";
          plan: {
            name: string;
            minutes: number;
            equipment: string;
            warmup: string | null;
            /**
             * @minItems 1
             * @maxItems 20
             */
            exercises: {
              name: string;
              sets: number;
              reps: string;
              rest: string;
              cue: string;
            }[];
          };
        }
      | {
          type: "products";
          items: {
            barcode: string;
            name: string;
            brand: string | null;
            score: number | null;
            band: ("Excellent" | "Good" | "Poor" | "Bad") | null;
            imageUrl: string | null;
            facts: string[];
          }[];
        }
    )[];
  }[];
}
export function getAssistantChat(): Promise<GetAssistantChatOutput> {
  return api.get<GetAssistantChatOutput>(`/api/public/app/assistant`).then((data) => _knownEnums(data, {"props":{"messages":{"items":{"props":{"role":{"enum":["user","assistant"]}}}}}}) as GetAssistantChatOutput);
}

export interface GetConversationInput {
  id: string;
}
export interface GetConversationOutput {
  conversation: {
    id: string;
    title: string;
    pinned: boolean;
    archived: boolean;
    lastMessageAt: string | null;
    createdAt: string;
  };
  messages: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    text: string;
    list: {
      shop: string;
      shopName: string;
      count: number;
    } | null;
    at: string;
    blocks?: (
      | {
          type: "recipe";
          title: string;
          minutes: number;
          servings: number;
          ingredients: {
            name: string;
            quantity: number | null;
            unit: string;
          }[];
          steps: string[];
          perServing: {
            kcal: number;
            protein: number;
            carbs: number;
            fat: number;
          };
          source: {
            name: string;
            url: string;
          } | null;
        }
      | {
          type: "workout";
          plan: {
            name: string;
            minutes: number;
            equipment: string;
            warmup: string | null;
            /**
             * @minItems 1
             * @maxItems 20
             */
            exercises: {
              name: string;
              sets: number;
              reps: string;
              rest: string;
              cue: string;
            }[];
          };
        }
      | {
          type: "products";
          items: {
            barcode: string;
            name: string;
            brand: string | null;
            score: number | null;
            band: ("Excellent" | "Good" | "Poor" | "Bad") | null;
            imageUrl: string | null;
            facts: string[];
          }[];
        }
    )[];
  }[];
}
export function getConversation(input: GetConversationInput): Promise<GetConversationOutput> {
  const { id, ...rest } = input;
  return api.get<GetConversationOutput>(`/api/public/app/assistant-chats/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"messages":{"items":{"props":{"role":{"enum":["user","assistant"]}}}}}}) as GetConversationOutput);
}

export interface GetLifetimeOfferOutput {
  status: "open" | "owned" | "sold_out" | "closed" | "__unknown__";
  productId: string;
  storeKey: string | null;
}
export function getLifetimeOffer(): Promise<GetLifetimeOfferOutput> {
  return api.get<GetLifetimeOfferOutput>(`/api/public/app/lifetime`).then((data) => _knownEnums(data, {"props":{"status":{"enum":["open","owned","sold_out","closed"]}}}) as GetLifetimeOfferOutput);
}

export interface GetMeOutput {
  isMember: boolean;
  isAdmin: boolean;
  plan: ("yearly" | "lifetime" | "__unknown__") | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  walkMap: boolean;
  recipeLibrary?: boolean;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/app/me`).then((data) => _knownEnums(data, {"props":{"plan":{"anyOf":{"string":{"enum":["yearly","lifetime"]}}}}}) as GetMeOutput);
}

export interface GetMyInsightsOutput {
  total: number;
  scored: number;
  average: number | null;
  bands: {
    band: "Excellent" | "Good" | "Poor" | "Bad" | "__unknown__";
    count: number;
  }[];
  categories: {
    category: string;
    count: number;
  }[];
  lowest: {
    barcode: string;
    name: string;
    brand: string | null;
    score: number;
    irish: boolean;
  }[];
}
export function getMyInsights(): Promise<GetMyInsightsOutput> {
  return api.get<GetMyInsightsOutput>(`/api/public/app/insights`).then((data) => _knownEnums(data, {"props":{"bands":{"items":{"props":{"band":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}) as GetMyInsightsOutput);
}

export interface GetMyTargetsOutput {
  details: {
    sex: "female" | "male" | "__unknown__";
    age: number;
    heightCm: number;
    weightKg: number;
    activity: "sedentary" | "light" | "moderate" | "very" | "__unknown__";
    goal: "lose" | "maintain" | "gain" | "__unknown__";
    meals: number;
  } | null;
}
export function getMyTargets(): Promise<GetMyTargetsOutput> {
  return api.get<GetMyTargetsOutput>(`/api/public/app/targets`).then((data) => _knownEnums(data, {"props":{"details":{"anyOf":{"object":{"props":{"sex":{"enum":["female","male"]},"activity":{"enum":["sedentary","light","moderate","very"]},"goal":{"enum":["lose","maintain","gain"]}}}}}}}) as GetMyTargetsOutput);
}

export interface GetOfflinePackOutput {
  pack: {
    version: number;
    createdAt: string;
    count: number;
    bytes: number;
    sha256: string;
    url: string;
  } | null;
}
export function getOfflinePack(): Promise<GetOfflinePackOutput> {
  return api.get<GetOfflinePackOutput>(`/api/public/app/offline-pack`);
}

export interface GetProductInput {
  barcode: string;
  scanned?: boolean;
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
    breakdown: {
      opens: string;
      views: {
        key: string;
        label: string;
        note: string | null;
        macros: {
          key: string;
          label: string;
          value: string | null;
        }[];
        good: {
          key: string;
          label: string;
          icon: string;
          value: string;
          verdict: string;
          concern: string;
          daily: string | null;
          note: string | null;
        }[];
        watch: {
          key: string;
          label: string;
          icon: string;
          value: string;
          verdict: string;
          concern: string;
          daily: string | null;
          note: string | null;
        }[];
      }[];
      additives: {
        key: string;
        label: string;
        icon: string;
        value: string;
        verdict: string;
        concern: string;
        daily: string | null;
        note: string | null;
      } | null;
      additiveList?: {
        name: string;
        concern: string;
        level: string;
        role: string | null;
        explanation: string;
        notes: string[];
      }[];
    } | null;
    tally: {
      total: number;
      rows: {
        label: string;
        concern: string;
        count: number;
      }[];
    } | null;
    why: {
      title: string;
      reasons: string[];
    } | null;
  } | null;
  reason: ("not_found" | "network_error" | "__unknown__") | null;
}
export function getProduct(input: GetProductInput): Promise<GetProductOutput> {
  const { barcode, ...rest } = input;
  return api.get<GetProductOutput>(`/api/public/app/product/${encodeURIComponent(String(barcode))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"product":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"kind":{"enum":["food","care","supplement"]},"flagged":{"items":{"props":{"concern":{"enum":["low","moderate","high"]}}}}}}}},"reason":{"anyOf":{"string":{"enum":["not_found","network_error"]}}}}}) as GetProductOutput);
}

export interface GetShopPageInput {
  url: string;
}
export interface GetShopPageOutput {
  barcode: string | null;
}
export function getShopPage(input: GetShopPageInput): Promise<GetShopPageOutput> {
  return api.get<GetShopPageOutput>(`/api/public/app/shop-page` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetSwapsInput {
  barcode: string;
  shop?: string;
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
    irish: boolean;
  }[];
  total: number;
  isMember: boolean;
  shelf: string | null;
}
export function getSwaps(input: GetSwapsInput): Promise<GetSwapsOutput> {
  const { barcode, ...rest } = input;
  return api.get<GetSwapsOutput>(`/api/public/app/swaps/${encodeURIComponent(String(barcode))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"swaps":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}) as GetSwapsOutput);
}

export interface GetWalkInput {
  id: string;
}
export interface GetWalkOutput {
  id: string;
  startedAt: string;
  endedAt: string;
  distanceM: number;
  durationS: number;
  isLoop: boolean;
  areaM2: number;
  county: string | null;
  path: number[][];
  title: string | null;
  place: string | null;
  movingS: number;
  elevationGainM: number | null;
  newGroundM: number;
  splits: {
    m: number;
    s: number;
  }[];
  elevation: number[][];
  photos: {
    id: string;
    walkId: string;
    url: string;
    takenAt: string;
    place: string | null;
  }[];
  previous: {
    id: string;
    startedAt: string;
    movingS: number;
  } | null;
}
export function getWalk(input: GetWalkInput): Promise<GetWalkOutput> {
  const { id, ...rest } = input;
  return api.get<GetWalkOutput>(`/api/public/app/walks/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetWalkSummaryOutput {
  goalM: number;
  weekM: number;
  week: number[];
  todayM: number;
  streakDays: number;
  totals: {
    walks: number;
    distanceM: number;
    loops: number;
    areaM2: number;
    counties: string[];
    uniqueM: number;
  };
  achievements: {
    id: string;
    title: string;
    earned: boolean;
  }[];
  words: number;
}
export function getWalkSummary(): Promise<GetWalkSummaryOutput> {
  return api.get<GetWalkSummaryOutput>(`/api/public/app/walk-summary`);
}

export interface ListConversationsOutput {
  conversations: {
    id: string;
    title: string;
    pinned: boolean;
    archived: boolean;
    lastMessageAt: string | null;
    createdAt: string;
  }[];
}
export function listConversations(): Promise<ListConversationsOutput> {
  return api.get<ListConversationsOutput>(`/api/public/app/assistant-chats`);
}

export interface ListMyIrishWordsOutput {
  words: {
    wordId: string;
    word: string;
    meaning: string;
    sentence: string;
    english: string;
    unlockedAt: string;
    place: string | null;
    walkId: string | null;
  }[];
}
export function listMyIrishWords(): Promise<ListMyIrishWordsOutput> {
  return api.get<ListMyIrishWordsOutput>(`/api/public/app/irish-words`);
}

export interface ListMyScansOutput {
  scans: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    id: string;
    irish: boolean;
    oneLiner: string | null;
    scannedAt: string;
  }[];
}
export function listMyScans(): Promise<ListMyScansOutput> {
  return api.get<ListMyScansOutput>(`/api/public/app/scans`).then((data) => _knownEnums(data, {"props":{"scans":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}) as ListMyScansOutput);
}

export interface ListMySwapsOutput {
  items: {
    original: {
      barcode: string;
      name: string;
      brand: string | null;
      score: number;
      band: "Excellent" | "Good" | "Poor" | "Bad" | "__unknown__";
      irish: boolean;
      imageUrl?: string | null;
    };
    swap: {
      barcode: string;
      name: string;
      brand: string | null;
      imageUrl: string | null;
      score: number | null;
      band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
      gain: number;
      reasons: string[];
      cautions: string[];
      irish: boolean;
    } | null;
  }[];
}
export function listMySwaps(): Promise<ListMySwapsOutput> {
  return api.get<ListMySwapsOutput>(`/api/public/app/my-swaps`).then((data) => _knownEnums(data, {"props":{"items":{"items":{"props":{"original":{"props":{"band":{"enum":["Excellent","Good","Poor","Bad"]}}},"swap":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}}}}}) as ListMySwapsOutput);
}

export interface ListMyWalksOutput {
  walks: {
    id: string;
    startedAt: string;
    endedAt: string;
    distanceM: number;
    durationS: number;
    isLoop: boolean;
    areaM2: number;
    county: string | null;
    path: number[][];
    title: string | null;
    place: string | null;
    movingS: number;
    elevationGainM: number | null;
    newGroundM: number;
  }[];
  totals: {
    walks: number;
    distanceM: number;
    loops: number;
    areaM2: number;
    counties: string[];
    uniqueM: number;
  };
}
export function listMyWalks(): Promise<ListMyWalksOutput> {
  return api.get<ListMyWalksOutput>(`/api/public/app/walks`);
}

export interface ListRecipeLibraryOutput {
  recipes: {
    title: string;
    minutes: number;
    servings: number;
    ingredients: {
      name: string;
      quantity: number | null;
      unit: string;
    }[];
    steps: string[];
    perServing: {
      kcal: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    id: string;
    description: string;
    meals: string[];
    diets: string[];
    contains: string[];
    check: string[];
    notes: string[];
    irish: boolean;
    added: string;
    photo: string | null;
    source: {
      name: string;
      url: string;
    };
  }[];
  figures: {
    name: string;
    url: string;
    licence: string;
  };
  links?: {
    id: string;
    title: string;
    creator: string | null;
    publisher: string;
    url: string;
    collection: string;
    themes: string[];
    serves: string | null;
    minutes: number | null;
    stated: {
      kcal: number | null;
      protein: number | null;
      carbs: number | null;
      fat: number | null;
    } | null;
    diets: string[];
    rights: string;
    showFull: boolean;
    addToList: boolean;
    macros: boolean;
    checked: string;
  }[];
  linkCollections?: {
    id: string;
    title: string;
    note: string;
    draft: boolean;
  }[];
}
export function listRecipeLibrary(): Promise<ListRecipeLibraryOutput> {
  return api.get<ListRecipeLibraryOutput>(`/api/public/app/recipe-library`);
}

export interface ListRecipesOutput {
  recipes: {
    title: string;
    minutes: number;
    servings: number;
    ingredients: {
      name: string;
      quantity: number | null;
      unit: string;
    }[];
    steps: string[];
    perServing: {
      kcal: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    source: {
      name: string;
      url: string;
    } | null;
    id: string;
    savedAt: string;
  }[];
}
export function listRecipes(): Promise<ListRecipesOutput> {
  return api.get<ListRecipesOutput>(`/api/public/app/recipes`);
}

export interface ListShoppingItemsOutput {
  items: {
    id: string;
    shop: string;
    name: string;
    brand: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    imageUrl: string | null;
    url: string;
    status: "pending" | "added" | "failed" | "__unknown__";
    section: string | null;
    amount: string | null;
  }[];
}
export function listShoppingItems(): Promise<ListShoppingItemsOutput> {
  return api.get<ListShoppingItemsOutput>(`/api/public/app/shopping-list`).then((data) => _knownEnums(data, {"props":{"items":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"status":{"enum":["pending","added","failed"]}}}}}}) as ListShoppingItemsOutput);
}

export interface ListTrainingInput {
  from: string;
  to: string;
}
export interface ListTrainingOutput {
  entries: {
    id: string;
    day: string;
    workout: string;
    status: "planned" | "completed" | "skipped" | "__unknown__";
    notes: string;
    completedAt: string | null;
    plan?: {
      name: string;
      minutes: number;
      equipment: string;
      warmup: string | null;
      /**
       * @minItems 1
       * @maxItems 20
       */
      exercises: {
        name: string;
        sets: number;
        reps: string;
        rest: string;
        cue: string;
      }[];
    } | null;
  }[];
  started?: boolean;
}
export function listTraining(input: ListTrainingInput): Promise<ListTrainingOutput> {
  return api.get<ListTrainingOutput>(`/api/public/app/training` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"entries":{"items":{"props":{"status":{"enum":["planned","completed","skipped"]}}}}}}) as ListTrainingOutput);
}

export interface ListWalkPhotosInput {
  before?: string;
}
export interface ListWalkPhotosOutput {
  photos: {
    id: string;
    walkId: string;
    url: string;
    takenAt: string;
    place: string | null;
  }[];
  more: boolean;
}
export function listWalkPhotos(input: ListWalkPhotosInput = {}): Promise<ListWalkPhotosOutput> {
  return api.get<ListWalkPhotosOutput>(`/api/public/app/walk-photos` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListWalksBetweenInput {
  from?: string;
  to?: string;
}
export interface ListWalksBetweenOutput {
  walks: {
    id: string;
    startedAt: string;
    endedAt: string;
    distanceM: number;
    durationS: number;
    isLoop: boolean;
    areaM2: number;
    county: string | null;
    path: number[][];
    title: string | null;
    place: string | null;
    movingS: number;
    elevationGainM: number | null;
    newGroundM: number;
  }[];
  more: boolean;
}
export function listWalksBetween(input: ListWalksBetweenInput = {}): Promise<ListWalksBetweenOutput> {
  return api.get<ListWalksBetweenOutput>(`/api/public/app/walk-history` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface NextIrishQuestionInput {
  walkId: string;
}
export interface NextIrishQuestionOutput {
  question: {
    wordId: string;
    word: string;
    answers: string[];
  } | null;
}
export function nextIrishQuestion(input: NextIrishQuestionInput): Promise<NextIrishQuestionOutput> {
  return api.post<NextIrishQuestionOutput>(`/api/public/app/irish-words`, input);
}

export interface RemoveShoppingItemInput {
  id: string;
}
export interface RemoveShoppingItemOutput {
  removed: boolean;
}
export function removeShoppingItem(input: RemoveShoppingItemInput): Promise<RemoveShoppingItemOutput> {
  const { id, ...rest } = input;
  return api.delete<RemoveShoppingItemOutput>(`/api/public/app/shopping-list/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface RenameWalkInput {
  id: string;
  title: string;
}
export interface RenameWalkOutput {
  id: string;
  startedAt: string;
  endedAt: string;
  distanceM: number;
  durationS: number;
  isLoop: boolean;
  areaM2: number;
  county: string | null;
  path: number[][];
  title: string | null;
  place: string | null;
  movingS: number;
  elevationGainM: number | null;
  newGroundM: number;
}
export function renameWalk(input: RenameWalkInput): Promise<RenameWalkOutput> {
  const { id, ...rest } = input;
  return api.patch<RenameWalkOutput>(`/api/public/app/walks/${encodeURIComponent(String(id))}`, rest);
}

export interface SaveMyScanInput {
  barcode: string;
  scannedAt?: string;
}
export interface SaveMyScanOutput {
  saved: boolean;
}
export function saveMyScan(input: SaveMyScanInput): Promise<SaveMyScanOutput> {
  return api.post<SaveMyScanOutput>(`/api/public/app/scans`, input);
}

export interface SaveMyTargetsInput {
  sex: "female" | "male";
  age: number;
  heightCm: number;
  weightKg: number;
  activity: "sedentary" | "light" | "moderate" | "very";
  goal: "lose" | "maintain" | "gain";
  meals: number;
}
export interface SaveMyTargetsOutput {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}
export function saveMyTargets(input: SaveMyTargetsInput): Promise<SaveMyTargetsOutput> {
  return api.put<SaveMyTargetsOutput>(`/api/public/app/targets`, input);
}

export interface SaveRecipeInput {
  title: string;
  minutes: number;
  servings: number;
  /**
   * @minItems 1
   * @maxItems 30
   */
  ingredients: {
    name: string;
    quantity: number | null;
    unit: string;
  }[];
  /**
   * @minItems 1
   * @maxItems 10
   */
  steps: string[];
  perServing: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  source: {
    name: string;
    url: string;
  } | null;
}
export interface SaveRecipeOutput {
  recipe: {
    title: string;
    minutes: number;
    servings: number;
    ingredients: {
      name: string;
      quantity: number | null;
      unit: string;
    }[];
    steps: string[];
    perServing: {
      kcal: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    source: {
      name: string;
      url: string;
    } | null;
    id: string;
    savedAt: string;
  };
}
export function saveRecipe(input: SaveRecipeInput): Promise<SaveRecipeOutput> {
  return api.post<SaveRecipeOutput>(`/api/public/app/recipes`, input);
}

export interface SaveWalkInput {
  /**
   * @minItems 2
   * @maxItems 6000
   */
  points: {
    lat: number;
    lng: number;
    t: number;
    alt?: number;
    seg?: number;
  }[];
  county?:
    | "Antrim"
    | "Armagh"
    | "Carlow"
    | "Cavan"
    | "Clare"
    | "Cork"
    | "Derry"
    | "Donegal"
    | "Down"
    | "Dublin"
    | "Fermanagh"
    | "Galway"
    | "Kerry"
    | "Kildare"
    | "Kilkenny"
    | "Laois"
    | "Leitrim"
    | "Limerick"
    | "Longford"
    | "Louth"
    | "Mayo"
    | "Meath"
    | "Monaghan"
    | "Offaly"
    | "Roscommon"
    | "Sligo"
    | "Tipperary"
    | "Tyrone"
    | "Waterford"
    | "Westmeath"
    | "Wexford"
    | "Wicklow"
    | "Aberdeen"
    | "Aberdeenshire"
    | "Angus"
    | "Argyll and Bute"
    | "Bedfordshire"
    | "Berkshire"
    | "Bristol"
    | "Buckinghamshire"
    | "Cambridgeshire"
    | "Cheshire"
    | "Clackmannanshire"
    | "Clwyd"
    | "Cornwall"
    | "Cumbria"
    | "Derbyshire"
    | "Devon"
    | "Dorset"
    | "Dumfries and Galloway"
    | "Dundee"
    | "Durham"
    | "Dyfed"
    | "East Ayrshire"
    | "East Dunbartonshire"
    | "East Lothian"
    | "East Renfrewshire"
    | "East Riding of Yorkshire"
    | "East Sussex"
    | "Edinburgh"
    | "Essex"
    | "Falkirk"
    | "Fife"
    | "Glasgow"
    | "Gloucestershire"
    | "Greater Manchester"
    | "Gwent"
    | "Gwynedd"
    | "Hampshire"
    | "Herefordshire"
    | "Hertfordshire"
    | "Highland"
    | "Inverclyde"
    | "Isle of Wight"
    | "Kent"
    | "Lancashire"
    | "Leicestershire"
    | "Lincolnshire"
    | "London"
    | "Merseyside"
    | "Mid Glamorgan"
    | "Midlothian"
    | "Moray"
    | "Norfolk"
    | "North Ayrshire"
    | "North Lanarkshire"
    | "North Yorkshire"
    | "Northamptonshire"
    | "Northumberland"
    | "Nottinghamshire"
    | "Orkney"
    | "Oxfordshire"
    | "Perth and Kinross"
    | "Powys"
    | "Renfrewshire"
    | "Rutland"
    | "Scottish Borders"
    | "Shetland"
    | "Shropshire"
    | "Somerset"
    | "South Ayrshire"
    | "South Glamorgan"
    | "South Lanarkshire"
    | "South Yorkshire"
    | "Staffordshire"
    | "Stirling"
    | "Suffolk"
    | "Surrey"
    | "Tyne and Wear"
    | "Warwickshire"
    | "West Dunbartonshire"
    | "West Glamorgan"
    | "West Lothian"
    | "West Midlands"
    | "West Sussex"
    | "West Yorkshire"
    | "Western Isles"
    | "Wiltshire"
    | "Worcestershire";
  clientId?: string;
  title?: string;
  place?: string;
}
export interface SaveWalkOutput {
  id: string;
  startedAt: string;
  endedAt: string;
  distanceM: number;
  durationS: number;
  isLoop: boolean;
  areaM2: number;
  county: string | null;
  path: number[][];
  title: string | null;
  place: string | null;
  movingS: number;
  elevationGainM: number | null;
  newGroundM: number;
}
export function saveWalk(input: SaveWalkInput): Promise<SaveWalkOutput> {
  return api.post<SaveWalkOutput>(`/api/public/app/walks`, input);
}

export interface ScoreLabelPhotosInput {
  barcode: string;
  /**
   * @minItems 1
   * @maxItems 3
   */
  images: string[];
  front?: string;
}
export interface ScoreLabelPhotosOutput {
  status: "saved" | "unread" | "__unknown__";
  message: string | null;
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
    breakdown: {
      opens: string;
      views: {
        key: string;
        label: string;
        note: string | null;
        macros: {
          key: string;
          label: string;
          value: string | null;
        }[];
        good: {
          key: string;
          label: string;
          icon: string;
          value: string;
          verdict: string;
          concern: string;
          daily: string | null;
          note: string | null;
        }[];
        watch: {
          key: string;
          label: string;
          icon: string;
          value: string;
          verdict: string;
          concern: string;
          daily: string | null;
          note: string | null;
        }[];
      }[];
      additives: {
        key: string;
        label: string;
        icon: string;
        value: string;
        verdict: string;
        concern: string;
        daily: string | null;
        note: string | null;
      } | null;
      additiveList?: {
        name: string;
        concern: string;
        level: string;
        role: string | null;
        explanation: string;
        notes: string[];
      }[];
    } | null;
    tally: {
      total: number;
      rows: {
        label: string;
        concern: string;
        count: number;
      }[];
    } | null;
    why: {
      title: string;
      reasons: string[];
    } | null;
  } | null;
}
export function scoreLabelPhotos(input: ScoreLabelPhotosInput): Promise<ScoreLabelPhotosOutput> {
  return api.post<ScoreLabelPhotosOutput>(`/api/public/app/label-photo`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["saved","unread"]},"product":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"kind":{"enum":["food","care","supplement"]},"flagged":{"items":{"props":{"concern":{"enum":["low","moderate","high"]}}}}}}}}}}) as ScoreLabelPhotosOutput);
}

export interface ScoreShopImagesInput {
  url: string;
  name: string;
  brand?: string;
  product?: boolean;
  /**
   * @minItems 1
   * @maxItems 8
   */
  images: {
    url: string;
    alt?: string;
  }[];
}
export interface ScoreShopImagesOutput {
  status: "scored" | "unscored" | "not_product" | "__unknown__";
  name: string | null;
  brand: string | null;
  score: number | null;
  band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  headline: string | null;
  summary: string | null;
  swap: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    gain: number;
    reasons: string[];
    cautions: string[];
    irish: boolean;
  } | null;
  swapInShop: boolean | null;
  swapUrl: string | null;
}
export function scoreShopImages(input: ScoreShopImagesInput): Promise<ScoreShopImagesOutput> {
  return api.post<ScoreShopImagesOutput>(`/api/public/app/shop-images`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["scored","unscored","not_product"]},"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"swap":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}}) as ScoreShopImagesOutput);
}

export interface ScoreShopOnlineInput {
  url: string;
  name: string;
  brand?: string;
  early?: boolean;
  product?: boolean;
}
export interface ScoreShopOnlineOutput {
  status: "scored" | "unscored" | "not_product" | "__unknown__";
  name: string | null;
  brand: string | null;
  score: number | null;
  band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  headline: string | null;
  summary: string | null;
  swap: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    gain: number;
    reasons: string[];
    cautions: string[];
    irish: boolean;
  } | null;
  swapInShop: boolean | null;
  swapUrl: string | null;
}
export function scoreShopOnline(input: ScoreShopOnlineInput): Promise<ScoreShopOnlineOutput> {
  return api.post<ScoreShopOnlineOutput>(`/api/public/app/shop-online`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["scored","unscored","not_product"]},"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"swap":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}}) as ScoreShopOnlineOutput);
}

export interface ScoreShopPageInput {
  url: string;
  name?: string;
  brand?: string;
  /**
   * @maxItems 8
   */
  gtins?: string[];
  text?: string;
  product?: boolean;
  byName?: boolean;
}
export interface ScoreShopPageOutput {
  status: "scored" | "unscored" | "not_product" | "__unknown__";
  basis: ("catalogue" | "page" | "__unknown__") | null;
  barcode: string | null;
  name: string | null;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  headline: string | null;
  summary: string | null;
  swap: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    gain: number;
    reasons: string[];
    cautions: string[];
    irish: boolean;
  } | null;
  swapInShop?: boolean | null;
  swapUrl?: string | null;
  byName?: boolean;
  /**
   * @maxItems 4
   */
  near?: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  }[];
}
export function scoreShopPage(input: ScoreShopPageInput): Promise<ScoreShopPageOutput> {
  return api.post<ScoreShopPageOutput>(`/api/public/app/shop-score`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["scored","unscored","not_product"]},"basis":{"anyOf":{"string":{"enum":["catalogue","page"]}}},"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"swap":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}},"near":{"items":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}) as ScoreShopPageOutput);
}

export interface ScoreShopScreenshotsInput {
  url: string;
  name?: string;
  brand?: string;
  /**
   * @minItems 1
   * @maxItems 3
   */
  images: string[];
}
export interface ScoreShopScreenshotsOutput {
  status: "scored" | "unscored" | "unread" | "__unknown__";
  message: string | null;
  name: string | null;
  brand: string | null;
  score: number | null;
  band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  headline: string | null;
  summary: string | null;
  swap: {
    barcode: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;
    score: number | null;
    band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
    gain: number;
    reasons: string[];
    cautions: string[];
    irish: boolean;
  } | null;
  swapInShop: boolean | null;
  swapUrl: string | null;
}
export function scoreShopScreenshots(input: ScoreShopScreenshotsInput): Promise<ScoreShopScreenshotsOutput> {
  return api.post<ScoreShopScreenshotsOutput>(`/api/public/app/shop-screenshots`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["scored","unscored","unread"]},"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"swap":{"anyOf":{"object":{"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}}}}}}}}) as ScoreShopScreenshotsOutput);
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

export interface SendAssistantMessageInput {
  text: string;
  steps?: {
    goal: number;
    /**
     * @maxItems 7
     */
    days: {
      day: string;
      steps: number;
    }[];
  };
  cards?: boolean;
}
export interface SendAssistantMessageOutput {
  reply: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    text: string;
    list: {
      shop: string;
      shopName: string;
      count: number;
    } | null;
    at: string;
    blocks?: (
      | {
          type: "recipe";
          title: string;
          minutes: number;
          servings: number;
          ingredients: {
            name: string;
            quantity: number | null;
            unit: string;
          }[];
          steps: string[];
          perServing: {
            kcal: number;
            protein: number;
            carbs: number;
            fat: number;
          };
          source: {
            name: string;
            url: string;
          } | null;
        }
      | {
          type: "workout";
          plan: {
            name: string;
            minutes: number;
            equipment: string;
            warmup: string | null;
            /**
             * @minItems 1
             * @maxItems 20
             */
            exercises: {
              name: string;
              sets: number;
              reps: string;
              rest: string;
              cue: string;
            }[];
          };
        }
      | {
          type: "products";
          items: {
            barcode: string;
            name: string;
            brand: string | null;
            score: number | null;
            band: ("Excellent" | "Good" | "Poor" | "Bad") | null;
            imageUrl: string | null;
            facts: string[];
          }[];
        }
    )[];
  };
}
export function sendAssistantMessage(input: SendAssistantMessageInput): Promise<SendAssistantMessageOutput> {
  return api.post<SendAssistantMessageOutput>(`/api/public/app/assistant`, input).then((data) => _knownEnums(data, {"props":{"reply":{"props":{"role":{"enum":["user","assistant"]}}}}}) as SendAssistantMessageOutput);
}

export interface SendConversationMessageInput {
  id: string;
  text: string;
  steps?: {
    goal: number;
    /**
     * @maxItems 7
     */
    days: {
      day: string;
      steps: number;
    }[];
  };
  cards?: boolean;
}
export interface SendConversationMessageOutput {
  reply: {
    id: string;
    role: "user" | "assistant" | "__unknown__";
    text: string;
    list: {
      shop: string;
      shopName: string;
      count: number;
    } | null;
    at: string;
    blocks?: (
      | {
          type: "recipe";
          title: string;
          minutes: number;
          servings: number;
          ingredients: {
            name: string;
            quantity: number | null;
            unit: string;
          }[];
          steps: string[];
          perServing: {
            kcal: number;
            protein: number;
            carbs: number;
            fat: number;
          };
          source: {
            name: string;
            url: string;
          } | null;
        }
      | {
          type: "workout";
          plan: {
            name: string;
            minutes: number;
            equipment: string;
            warmup: string | null;
            /**
             * @minItems 1
             * @maxItems 20
             */
            exercises: {
              name: string;
              sets: number;
              reps: string;
              rest: string;
              cue: string;
            }[];
          };
        }
      | {
          type: "products";
          items: {
            barcode: string;
            name: string;
            brand: string | null;
            score: number | null;
            band: ("Excellent" | "Good" | "Poor" | "Bad") | null;
            imageUrl: string | null;
            facts: string[];
          }[];
        }
    )[];
  };
  conversation: {
    id: string;
    title: string;
    pinned: boolean;
    archived: boolean;
    lastMessageAt: string | null;
    createdAt: string;
  };
}
export function sendConversationMessage(input: SendConversationMessageInput): Promise<SendConversationMessageOutput> {
  const { id, ...rest } = input;
  return api.post<SendConversationMessageOutput>(`/api/public/app/assistant-chats/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"reply":{"props":{"role":{"enum":["user","assistant"]}}}}}) as SendConversationMessageOutput);
}

export interface SetWalkGoalInput {
  goalM: number;
}
export interface SetWalkGoalOutput {
  goalM: number;
}
export function setWalkGoal(input: SetWalkGoalInput): Promise<SetWalkGoalOutput> {
  return api.post<SetWalkGoalOutput>(`/api/public/app/walk-summary`, input);
}

export interface UpdateConversationInput {
  id: string;
  title?: string;
  pinned?: boolean;
  archived?: boolean;
}
export interface UpdateConversationOutput {
  conversation: {
    id: string;
    title: string;
    pinned: boolean;
    archived: boolean;
    lastMessageAt: string | null;
    createdAt: string;
  };
}
export function updateConversation(input: UpdateConversationInput): Promise<UpdateConversationOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateConversationOutput>(`/api/public/app/assistant-chats/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateShoppingItemInput {
  id: string;
  status: "pending" | "added" | "failed";
}
export interface UpdateShoppingItemOutput {
  id: string;
  shop: string;
  name: string;
  brand: string | null;
  score: number | null;
  band: ("Excellent" | "Good" | "Poor" | "Bad" | "__unknown__") | null;
  imageUrl: string | null;
  url: string;
  status: "pending" | "added" | "failed" | "__unknown__";
  section: string | null;
  amount: string | null;
}
export function updateShoppingItem(input: UpdateShoppingItemInput): Promise<UpdateShoppingItemOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateShoppingItemOutput>(`/api/public/app/shopping-list/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"band":{"anyOf":{"string":{"enum":["Excellent","Good","Poor","Bad"]}}},"status":{"enum":["pending","added","failed"]}}}) as UpdateShoppingItemOutput);
}

export interface UpdateTrainingInput {
  id: string;
  status?: "planned" | "completed" | "skipped";
  notes?: string;
}
export interface UpdateTrainingOutput {
  entry: {
    id: string;
    day: string;
    workout: string;
    status: "planned" | "completed" | "skipped" | "__unknown__";
    notes: string;
    completedAt: string | null;
    plan?: {
      name: string;
      minutes: number;
      equipment: string;
      warmup: string | null;
      /**
       * @minItems 1
       * @maxItems 20
       */
      exercises: {
        name: string;
        sets: number;
        reps: string;
        rest: string;
        cue: string;
      }[];
    } | null;
  };
}
export function updateTraining(input: UpdateTrainingInput): Promise<UpdateTrainingOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateTrainingOutput>(`/api/public/app/training/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"entry":{"props":{"status":{"enum":["planned","completed","skipped"]}}}}}) as UpdateTrainingOutput);
}

export interface WithdrawAiProcessingInput {
  purpose?: "label_photos" | "shop_screenshots" | "agent";
}
export interface WithdrawAiProcessingOutput {
  version: number;
  labelPhotos: boolean;
  shopScreenshots: boolean;
  agent: boolean;
}
export function withdrawAiProcessing(input: WithdrawAiProcessingInput = {}): Promise<WithdrawAiProcessingOutput> {
  return api.delete<WithdrawAiProcessingOutput>(`/api/public/app/ai-consent` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface WriteProductSummaryInput {
  barcode: string;
}
export interface WriteProductSummaryOutput {
  summary: string | null;
}
export function writeProductSummary(input: WriteProductSummaryInput): Promise<WriteProductSummaryOutput> {
  const { barcode, ...rest } = input;
  return api.post<WriteProductSummaryOutput>(`/api/public/app/product/${encodeURIComponent(String(barcode))}/summary`, rest);
}
