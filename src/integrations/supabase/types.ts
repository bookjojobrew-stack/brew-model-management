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
      account_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_token: string
          email: string
          full_name: string | null
          id: string
          status: string
          updated_at: string
          user_id: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_token?: string
          email: string
          full_name?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_token?: string
          email?: string
          full_name?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      applications: {
        Row: {
          admin_notes: string | null
          age: string | null
          availability: string | null
          bust: string | null
          city: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          experience: string | null
          extra_urls: string[]
          eyes: string | null
          full_name: string
          fullbody_original_url: string | null
          fullbody_url: string | null
          gender: string | null
          guardian_consent: boolean
          guardian_email: string | null
          guardian_full_name: string | null
          guardian_phone: string | null
          hair: string | null
          headshot_original_url: string | null
          headshot_url: string | null
          height: string | null
          hips: string | null
          id: string
          instagram: string | null
          languages: string | null
          motivation: string | null
          phone: string | null
          prior_agency: string | null
          profile_url: string | null
          shoe: string | null
          status: string
          tiktok: string | null
          updated_at: string
          user_id: string | null
          waist: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          age?: string | null
          availability?: string | null
          bust?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          experience?: string | null
          extra_urls?: string[]
          eyes?: string | null
          full_name: string
          fullbody_original_url?: string | null
          fullbody_url?: string | null
          gender?: string | null
          guardian_consent?: boolean
          guardian_email?: string | null
          guardian_full_name?: string | null
          guardian_phone?: string | null
          hair?: string | null
          headshot_original_url?: string | null
          headshot_url?: string | null
          height?: string | null
          hips?: string | null
          id?: string
          instagram?: string | null
          languages?: string | null
          motivation?: string | null
          phone?: string | null
          prior_agency?: string | null
          profile_url?: string | null
          shoe?: string | null
          status?: string
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          waist?: string | null
        }
        Update: {
          admin_notes?: string | null
          age?: string | null
          availability?: string | null
          bust?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          experience?: string | null
          extra_urls?: string[]
          eyes?: string | null
          full_name?: string
          fullbody_original_url?: string | null
          fullbody_url?: string | null
          gender?: string | null
          guardian_consent?: boolean
          guardian_email?: string | null
          guardian_full_name?: string | null
          guardian_phone?: string | null
          hair?: string | null
          headshot_original_url?: string | null
          headshot_url?: string | null
          height?: string | null
          hips?: string | null
          id?: string
          instagram?: string | null
          languages?: string | null
          motivation?: string | null
          phone?: string | null
          prior_agency?: string | null
          profile_url?: string | null
          shoe?: string | null
          status?: string
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          waist?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          admin_notes: string | null
          assigned_models: string | null
          brand: string | null
          budget_range: string | null
          company: string
          consent: boolean
          contact_person: string
          country: string | null
          created_at: string
          description: string | null
          duration: string | null
          email: string
          id: string
          model_id: string | null
          models_required: string | null
          phone: string | null
          preferred_model: string | null
          project_type: string | null
          reference: string
          reference_urls: string[]
          shoot_date: string | null
          shoot_location: string | null
          status: string
          updated_at: string
          usage_rights: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_models?: string | null
          brand?: string | null
          budget_range?: string | null
          company: string
          consent?: boolean
          contact_person: string
          country?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          email: string
          id?: string
          model_id?: string | null
          models_required?: string | null
          phone?: string | null
          preferred_model?: string | null
          project_type?: string | null
          reference?: string
          reference_urls?: string[]
          shoot_date?: string | null
          shoot_location?: string | null
          status?: string
          updated_at?: string
          usage_rights?: string | null
        }
        Update: {
          admin_notes?: string | null
          assigned_models?: string | null
          brand?: string | null
          budget_range?: string | null
          company?: string
          consent?: boolean
          contact_person?: string
          country?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          email?: string
          id?: string
          model_id?: string | null
          models_required?: string | null
          phone?: string | null
          preferred_model?: string | null
          project_type?: string | null
          reference?: string
          reference_urls?: string[]
          shoot_date?: string | null
          shoot_location?: string | null
          status?: string
          updated_at?: string
          usage_rights?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      castings: {
        Row: {
          casting_date: string
          client: string | null
          country: string
          created_at: string
          criteria: string | null
          description: string | null
          end_date: string | null
          id: string
          location: string | null
          published: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          casting_date: string
          client?: string | null
          country?: string
          created_at?: string
          criteria?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          published?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          casting_date?: string
          client?: string | null
          country?: string
          created_at?: string
          criteria?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          published?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          category: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      jobs: {
        Row: {
          client: string | null
          created_at: string
          currency: string
          end_date: string | null
          end_time_of_day: string | null
          id: string
          job_date: string | null
          location: string | null
          model_id: string
          notes: string | null
          project_type: string | null
          rate_amount: number
          start_time: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client?: string | null
          created_at?: string
          currency?: string
          end_date?: string | null
          end_time_of_day?: string | null
          id?: string
          job_date?: string | null
          location?: string | null
          model_id: string
          notes?: string | null
          project_type?: string | null
          rate_amount?: number
          start_time?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          client?: string | null
          created_at?: string
          currency?: string
          end_date?: string | null
          end_time_of_day?: string | null
          id?: string
          job_date?: string | null
          location?: string | null
          model_id?: string
          notes?: string | null
          project_type?: string | null
          rate_amount?: number
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          model_id: string
          read_at: string | null
          sender_id: string | null
          sender_name: string | null
          sender_role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          model_id: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
          sender_role: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          model_id?: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
          sender_role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      model_calendar_events: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          kind: string
          model_id: string
          notes: string | null
          start_date: string
          start_time: string | null
          status: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          kind?: string
          model_id: string
          notes?: string | null
          start_date: string
          start_time?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          kind?: string
          model_id?: string
          notes?: string | null
          start_date?: string
          start_time?: string | null
          status?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_calendar_events_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      model_contracts: {
        Row: {
          body: string
          created_at: string
          id: string
          model_id: string
          signed_at: string | null
          signed_by: string | null
          signed_name: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          model_id: string
          signed_at?: string | null
          signed_by?: string | null
          signed_name?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          model_id?: string
          signed_at?: string | null
          signed_by?: string | null
          signed_name?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_contracts_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      model_images: {
        Row: {
          alt: string | null
          created_at: string
          id: string
          kind: string
          model_id: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          id?: string
          kind?: string
          model_id: string
          sort_order?: number
          url: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: string
          kind?: string
          model_id?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_images_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      model_payout_details: {
        Row: {
          bank_account_name: string | null
          bank_account_number: string | null
          bank_branch_code: string | null
          bank_name: string | null
          created_at: string
          mobile_money_number: string | null
          model_id: string
          payout_notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_branch_code?: string | null
          bank_name?: string | null
          created_at?: string
          mobile_money_number?: string | null
          model_id: string
          payout_notes?: string | null
          updated_at?: string
        }
        Update: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_branch_code?: string | null
          bank_name?: string | null
          created_at?: string
          mobile_money_number?: string | null
          model_id?: string
          payout_notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_payout_details_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: true
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      models: {
        Row: {
          age: string | null
          archived: boolean
          availability: string
          bio: string | null
          bust: string | null
          categories: string[]
          cover_image: string | null
          created_at: string
          dress_size: string | null
          email: string | null
          eyes: string | null
          facebook: string | null
          featured: boolean
          hair: string | null
          height: string | null
          hips: string | null
          id: string
          instagram: string | null
          location: string
          name: string
          new_face: boolean
          published: boolean
          shoe: string | null
          show_availability: boolean
          slug: string
          sort_order: number
          tiktok: string | null
          updated_at: string
          user_id: string | null
          video_url: string | null
          waist: string | null
          website: string | null
          x_url: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          age?: string | null
          archived?: boolean
          availability?: string
          bio?: string | null
          bust?: string | null
          categories?: string[]
          cover_image?: string | null
          created_at?: string
          dress_size?: string | null
          email?: string | null
          eyes?: string | null
          facebook?: string | null
          featured?: boolean
          hair?: string | null
          height?: string | null
          hips?: string | null
          id?: string
          instagram?: string | null
          location?: string
          name: string
          new_face?: boolean
          published?: boolean
          shoe?: string | null
          show_availability?: boolean
          slug: string
          sort_order?: number
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          video_url?: string | null
          waist?: string | null
          website?: string | null
          x_url?: string | null
          youtube?: string | null
        }
        Update: {
          age?: string | null
          archived?: boolean
          availability?: string
          bio?: string | null
          bust?: string | null
          categories?: string[]
          cover_image?: string | null
          created_at?: string
          dress_size?: string | null
          email?: string | null
          eyes?: string | null
          facebook?: string | null
          featured?: boolean
          hair?: string | null
          height?: string | null
          hips?: string | null
          id?: string
          instagram?: string | null
          location?: string
          name?: string
          new_face?: boolean
          published?: boolean
          shoe?: string | null
          show_availability?: boolean
          slug?: string
          sort_order?: number
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          video_url?: string | null
          waist?: string | null
          website?: string | null
          x_url?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      news: {
        Row: {
          body: string | null
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          created_at: string
          currency: string
          id: string
          job_id: string | null
          method: string | null
          model_id: string
          notes: string | null
          paid_at: string | null
          payout_destination: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency?: string
          id?: string
          job_id?: string | null
          method?: string | null
          model_id: string
          notes?: string | null
          paid_at?: string | null
          payout_destination?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          currency?: string
          id?: string
          job_id?: string | null
          method?: string | null
          model_id?: string
          notes?: string | null
          paid_at?: string | null
          payout_destination?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "models"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          welcomed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          welcomed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          welcomed_at?: string | null
        }
        Relationships: []
      }
      public_submission_events: {
        Row: {
          created_at: string
          email_hash: string
          id: string
          ip_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_hash: string
          id?: string
          ip_hash: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email_hash?: string
          id?: string
          ip_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      scout_applications: {
        Row: {
          about: string | null
          admin_notes: string | null
          city: string | null
          country: string | null
          created_at: string
          email: string
          experience: string | null
          full_name: string
          id: string
          instagram: string | null
          phone: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          admin_notes?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email: string
          experience?: string | null
          full_name: string
          id?: string
          instagram?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          about?: string | null
          admin_notes?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string
          experience?: string | null
          full_name?: string
          id?: string
          instagram?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      scout_contracts: {
        Row: {
          body: string
          created_at: string
          id: string
          scout_id: string
          signed_at: string | null
          signed_by: string | null
          signed_name: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          scout_id: string
          signed_at?: string | null
          signed_by?: string | null
          signed_name?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          scout_id?: string
          signed_at?: string | null
          signed_by?: string | null
          signed_name?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scout_contracts_scout_id_fkey"
            columns: ["scout_id"]
            isOneToOne: false
            referencedRelation: "scout_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      submission_upload_batches: {
        Row: {
          created_at: string
          expires_at: string
          folder: string
          id: string
          paths: string[]
          token_hash: string
          updated_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          folder: string
          id?: string
          paths: string[]
          token_hash: string
          updated_at?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          folder?: string
          id?: string
          paths?: string[]
          token_hash?: string
          updated_at?: string
          used_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      work_project_images: {
        Row: {
          alt: string | null
          created_at: string
          id: string
          project_id: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          id?: string
          project_id: string
          sort_order?: number
          url: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: string
          project_id?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_project_images_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "work_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      work_projects: {
        Row: {
          category: string
          client: string | null
          cover_image: string | null
          created_at: string
          description: string | null
          featured: boolean
          id: string
          project_date: string | null
          published: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          client?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          project_date?: string | null
          published?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          category?: string
          client?: string | null
          cover_image?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          project_date?: string | null
          published?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_model_profile: { Args: Record<PropertyKey, never>; Returns: string }
      claim_public_submission: {
        Args: { _email_hash: string; _ip_hash: string }
        Returns: boolean
      }
      claim_scout_profile: { Args: Record<PropertyKey, never>; Returns: string }
      current_model_id: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_scout: { Args: Record<PropertyKey, never>; Returns: boolean }
      scout_bookings: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          model_name: string
          project_type: string
          shoot_date: string
          shoot_location: string
          status: string
        }[]
      }
      sign_model_contract: {
        Args: { _contract_id: string; _name: string }
        Returns: undefined
      }
      sign_scout_contract: {
        Args: { _contract_id: string; _name: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "staff"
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
      app_role: ["admin", "staff"],
    },
  },
} as const
