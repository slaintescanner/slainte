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
    PostgrestVersion: "14.17"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
