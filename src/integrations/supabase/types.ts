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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_consents: {
        Row: {
          allowed: boolean
          granted_at: string
          purpose: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          allowed?: boolean
          granted_at?: string
          purpose: string
          user_id?: string
          version: number
        }
        Update: {
          allowed?: boolean
          granted_at?: string
          purpose?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      assistant_conversation_day_notes: {
        Row: {
          conversation_id: string
          created_at: string
          day: string
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          day: string
          note: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          day?: string
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversation_day_notes_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assistant_conversation_day_notes_owner_fkey"
            columns: ["conversation_id", "user_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "assistant_conversation_day_notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_conversation_messages: {
        Row: {
          blocks: Json | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          list: Json | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocks?: Json | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          list?: Json | null
          role: string
          user_id: string
        }
        Update: {
          blocks?: Json | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          list?: Json | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assistant_conversation_messages_owner_fkey"
            columns: ["conversation_id", "user_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "assistant_conversation_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_conversations: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          last_message_at: string | null
          named: boolean
          pinned_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          named?: boolean
          pinned_at?: string | null
          title?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          named?: boolean
          pinned_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_day_notes: {
        Row: {
          created_at: string
          day: string
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          note: string
          user_id: string
        }
        Update: {
          created_at?: string
          day?: string
          note?: string
          user_id?: string
        }
        Relationships: []
      }
      assistant_memories: {
        Row: {
          created_at: string
          fact: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fact: string
          id?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          fact?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      assistant_messages: {
        Row: {
          blocks: Json | null
          content: string
          created_at: string
          id: string
          list: Json | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocks?: Json | null
          content: string
          created_at?: string
          id?: string
          list?: Json | null
          role: string
          user_id?: string
        }
        Update: {
          blocks?: Json | null
          content?: string
          created_at?: string
          id?: string
          list?: Json | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      assistant_usage: {
        Row: {
          day: string
          used: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          used?: number
          user_id: string
        }
        Update: {
          day?: string
          used?: number
          user_id?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          brand: string | null
          created_at: string
          email: string
          id: string
          message: string
          product_name: string | null
          topic: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          product_name?: string | null
          topic: string
          user_id?: string | null
        }
        Update: {
          brand?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          product_name?: string | null
          topic?: string
          user_id?: string | null
        }
        Relationships: []
      }
      dietary_tags: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_restriction: boolean
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_restriction?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_restriction?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      irish_words_seen: {
        Row: {
          answered_at: string | null
          created_at: string
          outcome: string
          place: string | null
          user_id: string
          walk_id: string | null
          word_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          created_at?: string
          outcome?: string
          place?: string | null
          user_id: string
          walk_id?: string | null
          word_id: string
        }
        Update: {
          answered_at?: string | null
          created_at?: string
          outcome?: string
          place?: string | null
          user_id?: string
          walk_id?: string | null
          word_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "irish_words_seen_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "irish_words_seen_walk_id_fkey"
            columns: ["walk_id"]
            isOneToOne: false
            referencedRelation: "walks"
            referencedColumns: ["id"]
          },
        ]
      }
      member_targets: {
        Row: {
          activity: string
          age: number
          calories: number
          carbs_g: number
          created_at: string
          fat_g: number
          goal: string
          height_cm: number
          meals: number
          protein_g: number
          sex: string
          updated_at: string
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          activity: string
          age: number
          calories: number
          carbs_g: number
          created_at?: string
          fat_g: number
          goal: string
          height_cm: number
          meals?: number
          protein_g: number
          sex: string
          updated_at?: string
          user_id?: string
          weight_kg: number
        }
        Update: {
          activity?: string
          age?: number
          calories?: number
          carbs_g?: number
          created_at?: string
          fat_g?: number
          goal?: string
          height_cm?: number
          meals?: number
          protein_g?: number
          sex?: string
          updated_at?: string
          user_id?: string
          weight_kg?: number
        }
        Relationships: []
      }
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          field_sources: NonNullable<Json>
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
        ComputedFields: never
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
          field_sources?: NonNullable<Json>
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
          field_sources?: NonNullable<Json>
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
      offline_packs: {
        Row: {
          bytes: number
          created_at: string
          item_count: number
          path: string
          sha256: string
          status: string
          version: number
        }
        ComputedFields: never
        Insert: {
          bytes: number
          created_at?: string
          item_count: number
          path: string
          sha256: string
          status?: string
          version: number
        }
        Update: {
          bytes?: number
          created_at?: string
          item_count?: number
          path?: string
          sha256?: string
          status?: string
          version?: number
        }
        Relationships: []
      }
      online_labels: {
        Row: {
          brand: string | null
          checked_at: string
          created_at: string
          found: boolean
          ingredients_text: string | null
          name: string
          name_key: string
          nutriments: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          checked_at?: string
          created_at?: string
          found?: boolean
          ingredients_text?: string | null
          name: string
          name_key: string
          nutriments?: NonNullable<Json>
        }
        Update: {
          brand?: string | null
          checked_at?: string
          created_at?: string
          found?: boolean
          ingredients_text?: string | null
          name?: string
          name_key?: string
          nutriments?: NonNullable<Json>
        }
        Relationships: []
      }
      product_label_patches: {
        Row: {
          barcode: string
          created_at: string
          ingredients_text: string | null
          nutriments_patch: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          barcode: string
          created_at?: string
          ingredients_text?: string | null
          nutriments_patch?: NonNullable<Json>
        }
        Update: {
          barcode?: string
          created_at?: string
          ingredients_text?: string | null
          nutriments_patch?: NonNullable<Json>
        }
        Relationships: []
      }
      product_recommendations: {
        Row: {
          additive_delta: number | null
          availability_score: number
          calorie_delta: number | null
          category_match_score: number
          created_at: string
          dietary_match_score: number
          fibre_delta: number | null
          id: string
          ingredient_count_delta: number | null
          ingredient_improvement_score: number
          nutrition_improvement_score: number
          original_product_id: string
          overall_recommendation_score: number
          price_similarity_score: number
          primary_reason: string | null
          protein_delta: number | null
          purpose_match_score: number
          rank: number | null
          recommendation_algorithm_version: string
          recommendation_confidence: string
          recommended_product_id: string
          rule_version: number
          salt_delta: number | null
          saturated_fat_delta: number | null
          score_delta: number | null
          secondary_reason: string | null
          slainte_score_delta: number | null
          sugar_delta: number | null
          sweetener_delta: number | null
          tertiary_reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additive_delta?: number | null
          availability_score?: number
          calorie_delta?: number | null
          category_match_score?: number
          created_at?: string
          dietary_match_score?: number
          fibre_delta?: number | null
          id?: string
          ingredient_count_delta?: number | null
          ingredient_improvement_score?: number
          nutrition_improvement_score?: number
          original_product_id: string
          overall_recommendation_score?: number
          price_similarity_score?: number
          primary_reason?: string | null
          protein_delta?: number | null
          purpose_match_score?: number
          rank?: number | null
          recommendation_algorithm_version: string
          recommendation_confidence?: string
          recommended_product_id: string
          rule_version?: number
          salt_delta?: number | null
          saturated_fat_delta?: number | null
          score_delta?: number | null
          secondary_reason?: string | null
          slainte_score_delta?: number | null
          sugar_delta?: number | null
          sweetener_delta?: number | null
          tertiary_reason?: string | null
          updated_at?: string
        }
        Update: {
          additive_delta?: number | null
          availability_score?: number
          calorie_delta?: number | null
          category_match_score?: number
          created_at?: string
          dietary_match_score?: number
          fibre_delta?: number | null
          id?: string
          ingredient_count_delta?: number | null
          ingredient_improvement_score?: number
          nutrition_improvement_score?: number
          original_product_id?: string
          overall_recommendation_score?: number
          price_similarity_score?: number
          primary_reason?: string | null
          protein_delta?: number | null
          purpose_match_score?: number
          rank?: number | null
          recommendation_algorithm_version?: string
          recommendation_confidence?: string
          recommended_product_id?: string
          rule_version?: number
          salt_delta?: number | null
          saturated_fat_delta?: number | null
          score_delta?: number | null
          secondary_reason?: string | null
          slainte_score_delta?: number | null
          sugar_delta?: number | null
          sweetener_delta?: number | null
          tertiary_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_recommendations_original_product_id_fkey"
            columns: ["original_product_id"]
            isOneToOne: false
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_recommendations_recommended_product_id_fkey"
            columns: ["recommended_product_id"]
            isOneToOne: false
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
        ]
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
          last_scanned_at: string | null
          name: string
          nova_group: number | null
          nutriments: NonNullable<Json>
          score: number | null
          score_breakdown: NonNullable<Json>
          source: string
          summary: string | null
          summary_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additives?: string[]
          barcode: string
          brand?: string | null
          category?: string | null
          created_at?: string
          image_url?: string | null
          ingredients_text?: string | null
          last_scanned_at?: string | null
          name: string
          nova_group?: number | null
          nutriments?: NonNullable<Json>
          score?: number | null
          score_breakdown?: NonNullable<Json>
          source?: string
          summary?: string | null
          summary_key?: string | null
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
          last_scanned_at?: string | null
          name?: string
          nova_group?: number | null
          nutriments?: NonNullable<Json>
          score?: number | null
          score_breakdown?: NonNullable<Json>
          source?: string
          summary?: string | null
          summary_key?: string | null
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
          welcome_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Relationships: []
      }
      recommendation_categories: {
        Row: {
          created_at: string
          exclude_keyword: string[]
          id: string
          is_active: boolean
          match_keyword: string[]
          name: string
          parent_id: string | null
          purpose: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exclude_keyword?: string[]
          id?: string
          is_active?: boolean
          match_keyword?: string[]
          name: string
          parent_id?: string | null
          purpose?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          exclude_keyword?: string[]
          id?: string
          is_active?: boolean
          match_keyword?: string[]
          name?: string
          parent_id?: string | null
          purpose?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "recommendation_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_product_ingredients: {
        Row: {
          attention_score: number | null
          created_at: string
          e_number: string | null
          id: string
          is_added_sugar: boolean
          is_additive: boolean
          is_artificial_sweetener: boolean
          normalised_name: string | null
          position: number
          product_id: string
          raw_text: string | null
          source_confidence: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attention_score?: number | null
          created_at?: string
          e_number?: string | null
          id?: string
          is_added_sugar?: boolean
          is_additive?: boolean
          is_artificial_sweetener?: boolean
          normalised_name?: string | null
          position: number
          product_id: string
          raw_text?: string | null
          source_confidence?: string | null
          updated_at?: string
        }
        Update: {
          attention_score?: number | null
          created_at?: string
          e_number?: string | null
          id?: string
          is_added_sugar?: boolean
          is_additive?: boolean
          is_artificial_sweetener?: boolean
          normalised_name?: string | null
          position?: number
          product_id?: string
          raw_text?: string | null
          source_confidence?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_product_ingredients_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_product_nutrition: {
        Row: {
          added_sugars_g_100g: number | null
          carbohydrate_g_100g: number | null
          created_at: string
          energy_kcal_100g: number | null
          energy_kcal_serving: number | null
          energy_kj_100g: number | null
          fat_g_100g: number | null
          fibre_g_100g: number | null
          fibre_g_serving: number | null
          id: string
          nutrition_confidence: string
          nutrition_source: string | null
          product_id: string
          protein_g_100g: number | null
          protein_g_serving: number | null
          salt_g_100g: number | null
          salt_g_serving: number | null
          saturated_fat_g_100g: number | null
          saturated_fat_g_serving: number | null
          sodium_g_100g: number | null
          sugars_g_100g: number | null
          sugars_g_serving: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added_sugars_g_100g?: number | null
          carbohydrate_g_100g?: number | null
          created_at?: string
          energy_kcal_100g?: number | null
          energy_kcal_serving?: number | null
          energy_kj_100g?: number | null
          fat_g_100g?: number | null
          fibre_g_100g?: number | null
          fibre_g_serving?: number | null
          id?: string
          nutrition_confidence?: string
          nutrition_source?: string | null
          product_id: string
          protein_g_100g?: number | null
          protein_g_serving?: number | null
          salt_g_100g?: number | null
          salt_g_serving?: number | null
          saturated_fat_g_100g?: number | null
          saturated_fat_g_serving?: number | null
          sodium_g_100g?: number | null
          sugars_g_100g?: number | null
          sugars_g_serving?: number | null
          updated_at?: string
        }
        Update: {
          added_sugars_g_100g?: number | null
          carbohydrate_g_100g?: number | null
          created_at?: string
          energy_kcal_100g?: number | null
          energy_kcal_serving?: number | null
          energy_kj_100g?: number | null
          fat_g_100g?: number | null
          fibre_g_100g?: number | null
          fibre_g_serving?: number | null
          id?: string
          nutrition_confidence?: string
          nutrition_source?: string | null
          product_id?: string
          protein_g_100g?: number | null
          protein_g_serving?: number | null
          salt_g_100g?: number | null
          salt_g_serving?: number | null
          saturated_fat_g_100g?: number | null
          saturated_fat_g_serving?: number | null
          sodium_g_100g?: number | null
          sugars_g_100g?: number | null
          sugars_g_serving?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_product_nutrition_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_product_retailers: {
        Row: {
          country: string
          created_at: string
          data_source: string
          id: string
          irish_available: boolean
          last_price_checked: string | null
          online_available: boolean
          price_eur: number | null
          product_id: string
          retailer: string
          retailer_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          data_source: string
          id?: string
          irish_available?: boolean
          last_price_checked?: string | null
          online_available?: boolean
          price_eur?: number | null
          product_id: string
          retailer: string
          retailer_url?: string | null
          updated_at?: string
        }
        Update: {
          country?: string
          created_at?: string
          data_source?: string
          id?: string
          irish_available?: boolean
          last_price_checked?: string | null
          online_available?: boolean
          price_eur?: number | null
          product_id?: string
          retailer?: string
          retailer_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_product_retailers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_product_tags: {
        Row: {
          confidence: string
          created_at: string
          id: string
          product_id: string
          source: string
          tag_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string
          created_at?: string
          id?: string
          product_id: string
          source: string
          tag_id: string
          updated_at?: string
        }
        Update: {
          confidence?: string
          created_at?: string
          id?: string
          product_id?: string
          source?: string
          tag_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_product_tags_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "recommendation_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommendation_product_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "dietary_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_products: {
        Row: {
          additive_count: number | null
          artificial_sweetener_count: number | null
          availability_status: string
          barcode: string
          brand: string | null
          calories: number | null
          carbohydrates: number | null
          category_confidence: string
          category_id: string | null
          country: string | null
          created_at: string
          data_confidence: string
          data_source: string
          fibre: number | null
          id: string
          image_url: string | null
          ingredient_count: number | null
          ingredient_profile: NonNullable<Json>
          irish_available: boolean
          last_price_checked: string | null
          last_verified: string | null
          needs_verification: boolean
          nutrition_profile: NonNullable<Json>
          price: number | null
          price_eur: number | null
          price_per_100g: number | null
          price_per_serving: number | null
          product_name: string
          protein: number | null
          retailer: string | null
          salt: number | null
          saturated_fat: number | null
          serving_size: string | null
          short_name: string | null
          slainte_band: string | null
          slainte_score: number | null
          subcategory_id: string | null
          sugar: number | null
          total_fat: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additive_count?: number | null
          artificial_sweetener_count?: number | null
          availability_status?: string
          barcode: string
          brand?: string | null
          calories?: number | null
          carbohydrates?: number | null
          category_confidence?: string
          category_id?: string | null
          country?: string | null
          created_at?: string
          data_confidence?: string
          data_source: string
          fibre?: number | null
          id?: string
          image_url?: string | null
          ingredient_count?: number | null
          ingredient_profile?: NonNullable<Json>
          irish_available?: boolean
          last_price_checked?: string | null
          last_verified?: string | null
          needs_verification?: boolean
          nutrition_profile?: NonNullable<Json>
          price?: number | null
          price_eur?: number | null
          price_per_100g?: number | null
          price_per_serving?: number | null
          product_name: string
          protein?: number | null
          retailer?: string | null
          salt?: number | null
          saturated_fat?: number | null
          serving_size?: string | null
          short_name?: string | null
          slainte_band?: string | null
          slainte_score?: number | null
          subcategory_id?: string | null
          sugar?: number | null
          total_fat?: number | null
          updated_at?: string
        }
        Update: {
          additive_count?: number | null
          artificial_sweetener_count?: number | null
          availability_status?: string
          barcode?: string
          brand?: string | null
          calories?: number | null
          carbohydrates?: number | null
          category_confidence?: string
          category_id?: string | null
          country?: string | null
          created_at?: string
          data_confidence?: string
          data_source?: string
          fibre?: number | null
          id?: string
          image_url?: string | null
          ingredient_count?: number | null
          ingredient_profile?: NonNullable<Json>
          irish_available?: boolean
          last_price_checked?: string | null
          last_verified?: string | null
          needs_verification?: boolean
          nutrition_profile?: NonNullable<Json>
          price?: number | null
          price_eur?: number | null
          price_per_100g?: number | null
          price_per_serving?: number | null
          product_name?: string
          protein?: number | null
          retailer?: string | null
          salt?: number | null
          saturated_fat?: number | null
          serving_size?: string | null
          short_name?: string | null
          slainte_band?: string | null
          slainte_score?: number | null
          subcategory_id?: string | null
          sugar?: number | null
          total_fat?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "recommendation_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommendation_products_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "recommendation_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_reason_templates: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          metric: string | null
          priority: number
          reason_code: string
          template: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          metric?: string | null
          priority?: number
          reason_code: string
          template: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          metric?: string | null
          priority?: number
          reason_code?: string
          template?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      recommendation_rules: {
        Row: {
          category_id: string
          created_at: string
          explanation: string
          id: string
          is_active: boolean
          metric: string
          operator: string
          priority: number
          recommendation_direction: string
          rule_version: number
          severity: string
          threshold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          explanation: string
          id?: string
          is_active?: boolean
          metric: string
          operator: string
          priority?: number
          recommendation_direction: string
          rule_version?: number
          severity: string
          threshold: number
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          explanation?: string
          id?: string
          is_active?: boolean
          metric?: string
          operator?: string
          priority?: number
          recommendation_direction?: string
          rule_version?: number
          severity?: string
          threshold?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommendation_rules_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "recommendation_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      saved_recipes: {
        Row: {
          created_at: string
          id: string
          ingredients: NonNullable<Json>
          minutes: number
          per_serving: NonNullable<Json>
          servings: number
          source: Json | null
          steps: NonNullable<Json>
          title: string
          title_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredients: NonNullable<Json>
          minutes: number
          per_serving: NonNullable<Json>
          servings: number
          source?: Json | null
          steps: NonNullable<Json>
          title: string
          title_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ingredients?: NonNullable<Json>
          minutes?: number
          per_serving?: NonNullable<Json>
          servings?: number
          source?: Json | null
          steps?: NonNullable<Json>
          title?: string
          title_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_recipes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_score_backfill: {
        Row: {
          barcode: string
          score: number
        }
        ComputedFields: never
        Insert: {
          barcode: string
          score: number
        }
        Update: {
          barcode?: string
          score?: number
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
          score_breakdown: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          barcode: string
          brand?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          note?: string | null
          product_name: string
          score?: number | null
          score_breakdown?: NonNullable<Json>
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
          score_breakdown?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      shop_page_labels: {
        Row: {
          brand: string | null
          created_at: string
          ingredients_text: string | null
          name: string
          nutriments: NonNullable<Json>
          page_key: string
          shop: string
          submitted_by: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          ingredients_text?: string | null
          name: string
          nutriments?: NonNullable<Json>
          page_key: string
          shop: string
          submitted_by?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          ingredients_text?: string | null
          name?: string
          nutriments?: NonNullable<Json>
          page_key?: string
          shop?: string
          submitted_by?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      shopping_list_items: {
        Row: {
          amount: string | null
          brand: string | null
          created_at: string
          id: string
          image_url: string | null
          name: string
          score: number | null
          section: string | null
          shop: string
          status: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: string | null
          brand?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          score?: number | null
          section?: string | null
          shop: string
          status?: string
          url: string
          user_id?: string
        }
        Update: {
          amount?: string | null
          brand?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          score?: number | null
          section?: string | null
          shop?: string
          status?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      shopping_list_products: {
        Row: {
          brand: string | null
          id: string
          month: string
          name: string
          score: number | null
          shop: string
          url: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          id?: string
          month: string
          name: string
          score?: number | null
          shop: string
          url: string
        }
        Update: {
          brand?: string | null
          id?: string
          month?: string
          name?: string
          score?: number | null
          shop?: string
          url?: string
        }
        Relationships: []
      }
      staged_products: {
        Row: {
          brand: string
          category: string | null
          created_at: string
          id: string
          image_url: string | null
          ingredients_text: string
          linked_at: string | null
          linked_barcode: string | null
          nutriments: NonNullable<Json>
          product_name: string
          reviewed: boolean
          source_url: string | null
          submission_source: string
          submitted_by: string | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          category?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          ingredients_text: string
          linked_at?: string | null
          linked_barcode?: string | null
          nutriments?: NonNullable<Json>
          product_name: string
          reviewed?: boolean
          source_url?: string | null
          submission_source?: string
          submitted_by?: string | null
        }
        Update: {
          brand?: string
          category?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          ingredients_text?: string
          linked_at?: string | null
          linked_barcode?: string | null
          nutriments?: NonNullable<Json>
          product_name?: string
          reviewed?: boolean
          source_url?: string | null
          submission_source?: string
          submitted_by?: string | null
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
        ComputedFields: never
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
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          store: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          store?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          store?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      walk_cells: {
        Row: {
          cell: string
          user_id: string
          walk_id: string
        }
        ComputedFields: never
        Insert: {
          cell: string
          user_id: string
          walk_id: string
        }
        Update: {
          cell?: string
          user_id?: string
          walk_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "walk_cells_walk_id_fkey"
            columns: ["walk_id"]
            isOneToOne: false
            referencedRelation: "walks"
            referencedColumns: ["id"]
          },
        ]
      }
      walk_photos: {
        Row: {
          created_at: string
          id: string
          path: string
          user_id: string
          walk_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path: string
          user_id: string
          walk_id: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          user_id?: string
          walk_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "walk_photos_walk_id_fkey"
            columns: ["walk_id"]
            isOneToOne: false
            referencedRelation: "walks"
            referencedColumns: ["id"]
          },
        ]
      }
      walk_settings: {
        Row: {
          updated_at: string
          user_id: string
          weekly_goal_m: number
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          user_id: string
          weekly_goal_m?: number
        }
        Update: {
          updated_at?: string
          user_id?: string
          weekly_goal_m?: number
        }
        Relationships: [
          {
            foreignKeyName: "walk_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      walks: {
        Row: {
          area_m2: number
          client_id: string | null
          county: string | null
          created_at: string
          distance_m: number
          duration_s: number
          elevation: Json | null
          elevation_gain_m: number | null
          ended_at: string
          id: string
          is_loop: boolean
          moving_s: number | null
          new_ground_m: number
          path: NonNullable<Json>
          place: string | null
          splits: Json | null
          started_at: string
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_m2?: number
          client_id?: string | null
          county?: string | null
          created_at?: string
          distance_m: number
          duration_s: number
          elevation?: Json | null
          elevation_gain_m?: number | null
          ended_at: string
          id?: string
          is_loop?: boolean
          moving_s?: number | null
          new_ground_m?: number
          path: NonNullable<Json>
          place?: string | null
          splits?: Json | null
          started_at: string
          title?: string | null
          user_id?: string
        }
        Update: {
          area_m2?: number
          client_id?: string | null
          county?: string | null
          created_at?: string
          distance_m?: number
          duration_s?: number
          elevation?: Json | null
          elevation_gain_m?: number | null
          ended_at?: string
          id?: string
          is_loop?: boolean
          moving_s?: number | null
          new_ground_m?: number
          path?: NonNullable<Json>
          place?: string | null
          splits?: Json | null
          started_at?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      workout_entries: {
        Row: {
          completed_at: string | null
          created_at: string
          day: string
          id: string
          notes: string
          plan: Json | null
          status: string
          user_id: string
          workout: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          day: string
          id?: string
          notes?: string
          plan?: Json | null
          status?: string
          user_id?: string
          workout: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          day?: string
          id?: string
          notes?: string
          plan?: Json | null
          status?: string
          user_id?: string
          workout?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_assistant_message: {
        Args: { _day: string; _limit: number; _user_id: string }
        Returns: boolean
      }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_walk_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      my_walk_totals: {
        Args: Record<PropertyKey, never>
        Returns: {
          area_m2: number
          counties: string[]
          distance_m: number
          loops: number
          walks: number
        }[]
      }
      release_assistant_message: {
        Args: { _day: string; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "walker"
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
    Enums: {
      app_role: ["admin", "moderator", "user", "walker"],
    },
  },
} as const
