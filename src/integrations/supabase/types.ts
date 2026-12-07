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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      career_roles: {
        Row: {
          category: string
          description: string
          id: string
          requirements: NonNullable<Json>
          skills: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          description: string
          id: string
          requirements?: NonNullable<Json>
          skills?: NonNullable<Json>
          title: string
        }
        Update: {
          category?: string
          description?: string
          id?: string
          requirements?: NonNullable<Json>
          skills?: NonNullable<Json>
          title?: string
        }
        Relationships: []
      }
      generation_jobs: {
        Row: {
          created_at: string
          error_message: string | null
          fingerprint: string
          id: string
          roadmap_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          fingerprint: string
          id?: string
          roadmap_id?: string | null
          status: string
          user_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          fingerprint?: string
          id?: string
          roadmap_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generation_jobs_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generation_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_resources: {
        Row: {
          category: string
          covered_skills: NonNullable<Json>
          difficulty: string
          id: string
          platform: string
          pricing: string
          skill: string
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category: string
          covered_skills?: NonNullable<Json>
          difficulty?: string
          id: string
          platform?: string
          pricing?: string
          skill: string
          title: string
          url: string
        }
        Update: {
          category?: string
          covered_skills?: NonNullable<Json>
          difficulty?: string
          id?: string
          platform?: string
          pricing?: string
          skill?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          career: string
          college: string
          created_at: string
          daily_hours: number
          experience: string
          full_name: string
          graduation_year: number | null
          id: string
          interests: string
          qualification: string
        }
        ComputedFields: never
        Insert: {
          career?: string
          college?: string
          created_at?: string
          daily_hours?: number
          experience?: string
          full_name?: string
          graduation_year?: number | null
          id: string
          interests?: string
          qualification?: string
        }
        Update: {
          career?: string
          college?: string
          created_at?: string
          daily_hours?: number
          experience?: string
          full_name?: string
          graduation_year?: number | null
          id?: string
          interests?: string
          qualification?: string
        }
        Relationships: []
      }
      progress_tracking: {
        Row: {
          completed: boolean
          id: string
          roadmap_id: string
          task_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          id?: string
          roadmap_id: string
          task_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          id?: string
          roadmap_id?: string
          task_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progress_tracking_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progress_tracking_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_milestones: {
        Row: {
          completed: boolean
          id: string
          phase_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          id?: string
          phase_id: string
          title: string
          user_id: string
        }
        Update: {
          completed?: boolean
          id?: string
          phase_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_milestones_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "roadmap_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roadmap_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_phases: {
        Row: {
          content: NonNullable<Json>
          id: string
          position: number
          roadmap_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          id?: string
          position: number
          roadmap_id: string
          title: string
          user_id: string
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          position?: number
          roadmap_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_phases_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roadmap_phases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmaps: {
        Row: {
          career: string
          content: NonNullable<Json>
          created_at: string
          duration_months: number | null
          generation_key: string | null
          id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          career: string
          content: NonNullable<Json>
          created_at?: string
          duration_months?: number | null
          generation_key?: string | null
          id?: string
          source: string
          user_id: string
        }
        Update: {
          career?: string
          content?: NonNullable<Json>
          created_at?: string
          duration_months?: number | null
          generation_key?: string | null
          id?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmaps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_interview_questions: {
        Row: {
          category: string
          completed: boolean
          created_at: string
          id: string
          question: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          completed?: boolean
          created_at?: string
          id?: string
          question: string
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean
          created_at?: string
          id?: string
          question?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_interview_questions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_assessments: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_gap_analyses: {
        Row: {
          analysis: NonNullable<Json>
          career: string
          created_at: string
          fingerprint: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis: NonNullable<Json>
          career: string
          created_at?: string
          fingerprint: string
          id?: string
          user_id: string
        }
        Update: {
          analysis?: NonNullable<Json>
          career?: string
          created_at?: string
          fingerprint?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_gap_analyses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_skills: {
        Row: {
          category: string
          id: string
          level: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          id?: string
          level: string
          name: string
          user_id: string
        }
        Update: {
          category?: string
          id?: string
          level?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_skills_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_student_generation: {
        Args: { p_fingerprint: string }
        Returns: boolean
      }
      save_student_assessment: { Args: { p_skills: Json }; Returns: undefined }
      save_student_roadmap: {
        Args: {
          p_career: string
          p_content: Json
          p_key: string
          p_months: number
        }
        Returns: string
      }
      set_student_task: {
        Args: { p_completed: boolean; p_key: string; p_roadmap_id: string }
        Returns: undefined
      }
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
