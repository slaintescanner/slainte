export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      nura_additives: {
        Row: {
          ai_allowed_claims: string
          ai_prohibited_claims: string
          category: string
          context_required: boolean
          e_number: string
          e_number_spaced: string | null
          eu_food_status: string
          fact_confidence: string
          flags: string | null
          functional_class: string
          last_reviewed: string | null
          lookup_aliases: string | null
          lookup_key: string
          name: string
          nura_attention_band: string
          nura_attention_score: number
          nura_editorial_confidence: string
          nura_score_definition: string
          plain_english_explanation: string | null
          regulatory_note: string | null
          review_level: string
          source_crosscheck: string | null
          source_primary: string
        }
        Insert: {
          ai_allowed_claims?: string
          ai_prohibited_claims?: string
          category: string
          context_required?: boolean
          e_number: string
          e_number_spaced?: string | null
          eu_food_status: string
          fact_confidence?: string
          flags?: string | null
          functional_class: string
          last_reviewed?: string | null
          lookup_aliases?: string | null
          lookup_key: string
          name: string
          nura_attention_band: string
          nura_attention_score: number
          nura_editorial_confidence?: string
          nura_score_definition?: string
          plain_english_explanation?: string | null
          regulatory_note?: string | null
          review_level: string
          source_crosscheck?: string | null
          source_primary?: string
        }
        Update: {
          ai_allowed_claims?: string
          ai_prohibited_claims?: string
          category?: string
          context_required?: boolean
          e_number?: string
          e_number_spaced?: string | null
          eu_food_status?: string
          fact_confidence?: string
          flags?: string | null
          functional_class?: string
          last_reviewed?: string | null
          lookup_aliases?: string | null
          lookup_key?: string
          name?: string
          nura_attention_band?: string
          nura_attention_score?: number
          nura_editorial_confidence?: string
          nura_score_definition?: string
          plain_english_explanation?: string | null
          regulatory_note?: string | null
          review_level?: string
          source_crosscheck?: string | null
          source_primary?: string
        }
        Relationships: []
      }
      nura_category_mapping: {
        Row: {
          confidence: string | null
          created_at: string
          id: string
          mapping_method: string | null
          nura_category: string
          source_category: string
          updated_at: string
        }
        Insert: {
          confidence?: string | null
          created_at?: string
          id?: string
          mapping_method?: string | null
          nura_category: string
          source_category: string
          updated_at?: string
        }
        Update: {
          confidence?: string | null
          created_at?: string
          id?: string
          mapping_method?: string | null
          nura_category?: string
          source_category?: string
          updated_at?: string
        }
        Relationships: []
      }
      nura_irish_products: {
        Row: {
          barcode: string
          brand: string | null
          carbohydrate_g_100g: number | null
          category: string | null
          created_at: string
          energy_kcal_100g: number | null
          fat_g_100g: number | null
          fibre_g_100g: number | null
          ingredients_text: string | null
          product_name: string
          protein_g_100g: number | null
          quantity: string | null
          retailer: string | null
          salt_g_100g: number | null
          saturated_fat_g_100g: number | null
          source_note: string
          sugars_g_100g: number | null
          updated_at: string
        }
        Insert: {
          barcode: string
          brand?: string | null
          carbohydrate_g_100g?: number | null
          category?: string | null
          created_at?: string
          energy_kcal_100g?: number | null
          fat_g_100g?: number | null
          fibre_g_100g?: number | null
          ingredients_text?: string | null
          product_name: string
          protein_g_100g?: number | null
          quantity?: string | null
          retailer?: string | null
          salt_g_100g?: number | null
          saturated_fat_g_100g?: number | null
          source_note?: string
          sugars_g_100g?: number | null
          updated_at?: string
        }
        Update: {
          barcode?: string
          brand?: string | null
          carbohydrate_g_100g?: number | null
          category?: string | null
          created_at?: string
          energy_kcal_100g?: number | null
          fat_g_100g?: number | null
          fibre_g_100g?: number | null
          ingredients_text?: string | null
          product_name?: string
          protein_g_100g?: number | null
          quantity?: string | null
          retailer?: string | null
          salt_g_100g?: number | null
          saturated_fat_g_100g?: number | null
          source_note?: string
          sugars_g_100g?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      nura_product_additives: {
        Row: {
          created_at: string
          detection_confidence: string | null
          detection_method: string | null
          e_number: string
          id: string
          ingredient_position: number | null
          product_id: string
        }
        Insert: {
          created_at?: string
          detection_confidence?: string | null
          detection_method?: string | null
          e_number: string
          id?: string
          ingredient_position?: number | null
          product_id: string
        }
        Update: {
          created_at?: string
          detection_confidence?: string | null
          detection_method?: string | null
          e_number?: string
          id?: string
          ingredient_position?: number | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "nura_product_additives_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "nura_products"
            referencedColumns: ["id"]
          },
        ]
      }
      nura_product_allergens: {
        Row: {
          allergen: string
          confidence: string | null
          created_at: string
          id: string
          product_id: string
          source: string | null
          status: string
        }
        Insert: {
          allergen: string
          confidence?: string | null
          created_at?: string
          id?: string
          product_id: string
          source?: string | null
          status: string
        }
        Update: {
          allergen?: string
          confidence?: string | null
          created_at?: string
          id?: string
          product_id?: string
          source?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "nura_product_allergens_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "nura_products"
            referencedColumns: ["id"]
          },
        ]
      }
      nura_product_corrections: {
        Row: {
          barcode: string
          created_at: string
          field: string
          id: string
          image_url: string | null
          old_value: string | null
          product_id: string | null
          reviewed_at: string | null
          status: string
          suggested_value: string | null
          user_id: string
          user_note: string | null
        }
        Insert: {
          barcode: string
          created_at?: string
          field: string
          id?: string
          image_url?: string | null
          old_value?: string | null
          product_id?: string | null
          reviewed_at?: string | null
          status?: string
          suggested_value?: string | null
          user_id: string
          user_note?: string | null
        }
        Update: {
          barcode?: string
          created_at?: string
          field?: string
          id?: string
          image_url?: string | null
          old_value?: string | null
          product_id?: string | null
          reviewed_at?: string | null
          status?: string
          suggested_value?: string | null
          user_id?: string
          user_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nura_product_corrections_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "nura_products"
            referencedColumns: ["id"]
          },
        ]
      }
      nura_product_ingredients: {
        Row: {
          compound_group: string | null
          created_at: string
          e_number: string | null
          id: string
          is_additive: boolean
          normalised_name: string | null
          parent_ingredient: string | null
          percentage: number | null
          percentage_is_estimated: boolean
          position: number
          product_id: string
          raw_text: string | null
          source_confidence: string | null
          updated_at: string
        }
        Insert: {
          compound_group?: string | null
          created_at?: string
          e_number?: string | null
          id?: string
          is_additive?: boolean
          normalised_name?: string | null
          parent_ingredient?: string | null
          percentage?: number | null
          percentage_is_estimated?: boolean
          position: number
          product_id: string
          raw_text?: string | null
          source_confidence?: string | null
          updated_at?: string
        }
        Update: {
          compound_group?: string | null
          created_at?: string
          e_number?: string | null
          id?: string
          is_additive?: boolean
          normalised_name?: string | null
          parent_ingredient?: string | null
          percentage?: number | null
          percentage_is_estimated?: boolean
          position?: number
          product_id?: string
          raw_text?: string | null
          source_confidence?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nura_product_ingredients_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "nura_products"
            referencedColumns: ["id"]
          },
        ]
      }
      nura_product_nutrition: {
        Row: {
          carbohydrate_g_100g: number | null
          carbohydrate_g_serving: number | null
          created_at: string
          energy_kcal_100g: number | null
          energy_kcal_serving: number | null
          energy_kj_100g: number | null
          energy_kj_serving: number | null
          fat_g_100g: number | null
          fat_g_serving: number | null
          fibre_g_100g: number | null
          fibre_g_serving: number | null
          id: string
          nutrition_confidence: string | null
          nutrition_source: string | null
          product_id: string
          protein_g_100g: number | null
          protein_g_serving: number | null
          salt_g_100g: number | null
          salt_g_serving: number | null
          saturated_fat_g_100g: number | null
          saturated_fat_g_serving: number | null
          serving_size: string | null
          serving_unit: string | null
          sodium_g_100g: number | null
          sodium_g_serving: number | null
          source_last_updated: string | null
          sugars_g_100g: number | null
          sugars_g_serving: number | null
          updated_at: string
        }
        Insert: {
          carbohydrate_g_100g?: number | null
          carbohydrate_g_serving?: number | null
          created_at?: string
          energy_kcal_100g?: number | null
          energy_kcal_serving?: number | null
          energy_kj_100g?: number | null
          energy_kj_serving?: number | null
          fat_g_100g?: number | null
          fat_g_serving?: number | null
          fibre_g_100g?: number | null
          fibre_g_serving?: number | null
          id?: string
          nutrition_confidence?: string | null
          nutrition_source?: string | null
          product_id: string
          protein_g_100g?: number | null
          protein_g_serving?: number | null
          salt_g_100g?: number | null
          salt_g_serving?: number | null
          saturated_fat_g_100g?: number | null
          saturated_fat_g_serving?: number | null
          serving_size?: string | null
          serving_unit?: string | null
          sodium_g_100g?: number | null
          sodium_g_serving?: number | null
          source_last_updated?: string | null
          sugars_g_100g?: number | null
          sugars_g_serving?: number | null
          updated_at?: string
        }
        Update: {
          carbohydrate_g_100g?: number | null
          carbohydrate_g_serving?: number | null
          created_at?: string
          energy_kcal_100g?: number | null
          energy_kcal_serving?: number | null
          energy_kj_100g?: number | null
          energy_kj_serving?: number | null
          fat_g_100g?: number | null
          fat_g_serving?: number | null
          fibre_g_100g?: number | null
          fibre_g_serving?: number | null
          id?: string
          nutrition_confidence?: string | null
          nutrition_source?: string | null
          product_id?: string
          protein_g_100g?: number | null
          protein_g_serving?: number | null
          salt_g_100g?: number | null
          salt_g_serving?: number | null
          saturated_fat_g_100g?: number | null
          saturated_fat_g_serving?: number | null
          serving_size?: string | null
          serving_unit?: string | null
          sodium_g_100g?: number | null
          sodium_g_serving?: number | null
          source_last_updated?: string | null
          sugars_g_100g?: number | null
          sugars_g_serving?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nura_product_nutrition_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "nura_products"
            referencedColumns: ["id"]
          },
        ]
      }
      nura_products: {
        Row: {
          additives_count: number
          allergens: string | null
          barcode: string
          brand: string | null
          brands: string | null
          categories: string | null
          category: string | null
          category_confidence: string | null
          countries: string | null
          countries_tags: string | null
          created_at: string
          data_completeness: string | null
          data_quality_score: number | null
          field_sources: Json
          generic_name: string | null
          id: string
          ingredients_count: number
          ingredients_hash: string | null
          ingredients_normalised: string | null
          ingredients_raw: string | null
          nova_group: number | null
          nura_last_checked: string | null
          nutrition_hash: string | null
          original_scanned_code: string | null
          product_changed: boolean
          product_image_small_url: string | null
          product_image_url: string | null
          product_name: string | null
          source: string
          source_attribution: string | null
          source_last_updated: string | null
          source_license: string | null
          source_nutrition_grade: string | null
          source_product_id: string | null
          source_schema_version: string | null
          source_url: string | null
          sources_used: string | null
          subcategory: string | null
          traces: string | null
          updated_at: string
        }
        Insert: {
          additives_count?: number
          allergens?: string | null
          barcode: string
          brand?: string | null
          brands?: string | null
          categories?: string | null
          category?: string | null
          category_confidence?: string | null
          countries?: string | null
          countries_tags?: string | null
          created_at?: string
          data_completeness?: string | null
          data_quality_score?: number | null
          field_sources?: Json
          generic_name?: string | null
          id?: string
          ingredients_count?: number
          ingredients_hash?: string | null
          ingredients_normalised?: string | null
          ingredients_raw?: string | null
          nova_group?: number | null
          nura_last_checked?: string | null
          nutrition_hash?: string | null
          original_scanned_code?: string | null
          product_changed?: boolean
          product_image_small_url?: string | null
          product_image_url?: string | null
          product_name?: string | null
          source?: string
          source_attribution?: string | null
          source_last_updated?: string | null
          source_license?: string | null
          source_nutrition_grade?: string | null
          source_product_id?: string | null
          source_schema_version?: string | null
          source_url?: string | null
          sources_used?: string | null
          subcategory?: string | null
          traces?: string | null
          updated_at?: string
        }
        Update: {
          additives_count?: number
          allergens?: string | null
          barcode?: string
          brand?: string | null
          brands?: string | null
          categories?: string | null
          category?: string | null
          category_confidence?: string | null
          countries?: string | null
          countries_tags?: string | null
          created_at?: string
          data_completeness?: string | null
          data_quality_score?: number | null
          field_sources?: Json
          generic_name?: string | null
          id?: string
          ingredients_count?: number
          ingredients_hash?: string | null
          ingredients_normalised?: string | null
          ingredients_raw?: string | null
          nova_group?: number | null
          nura_last_checked?: string | null
          nutrition_hash?: string | null
          original_scanned_code?: string | null
          product_changed?: boolean
          product_image_small_url?: string | null
          product_image_url?: string | null
          product_name?: string | null
          source?: string
          source_attribution?: string | null
          source_last_updated?: string | null
          source_license?: string | null
          source_nutrition_grade?: string | null
          source_product_id?: string | null
          source_schema_version?: string | null
          source_url?: string | null
          sources_used?: string | null
          subcategory?: string | null
          traces?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          additives: string[]
          barcode: string
          brand: string | null
          category: string | null
          created_at: string
          image_url: string | null
          ingredients_text: string | null
          name: string
          nova_group: number | null
          nutriments: Json
          score: number | null
          score_breakdown: Json
          source: string
          updated_at: string
        }
        Insert: {
          additives?: string[]
          barcode: string
          brand?: string | null
          category?: string | null
          created_at?: string
          image_url?: string | null
          ingredients_text?: string | null
          name: string
          nova_group?: number | null
          nutriments?: Json
          score?: number | null
          score_breakdown?: Json
          source?: string
          updated_at?: string
        }
        Update: {
          additives?: string[]
          barcode?: string
          brand?: string | null
          category?: string | null
          created_at?: string
          image_url?: string | null
          ingredients_text?: string | null
          name?: string
          nova_group?: number | null
          nutriments?: Json
          score?: number | null
          score_breakdown?: Json
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      scans: {
        Row: {
          barcode: string
          brand: string | null
          created_at: string
          id: string
          image_url: string | null
          note: string | null
          product_name: string
          score: number | null
          score_breakdown: Json
          user_id: string
        }
        Insert: {
          barcode: string
          brand?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          note?: string | null
          product_name: string
          score?: number | null
          score_breakdown?: Json
          user_id: string
        }
        Update: {
          barcode?: string
          brand?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          note?: string | null
          product_name?: string
          score?: number | null
          score_breakdown?: Json
          user_id?: string
        }
        Relationships: []
      }
      step_days: {
        Row: {
          day: string
          goal: number
          id: string
          steps: number
          updated_at: string
          user_id: string
        }
        Insert: {
          day: string
          goal?: number
          id?: string
          steps?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          day?: string
          goal?: number
          id?: string
          steps?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
