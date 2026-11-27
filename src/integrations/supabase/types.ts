export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      ai_providers: {
        Row: {
          accent_from: string | null;
          accent_to: string | null;
          category: string;
          created_at: string;
          description: string | null;
          featured: boolean;
          id: string;
          mark: string | null;
          model_tag: string | null;
          name: string;
          tier: string;
          vendor: string | null;
        };
        Insert: {
          accent_from?: string | null;
          accent_to?: string | null;
          category: string;
          created_at?: string;
          description?: string | null;
          featured?: boolean;
          id: string;
          mark?: string | null;
          model_tag?: string | null;
          name: string;
          tier?: string;
          vendor?: string | null;
        };
        Update: {
          accent_from?: string | null;
          accent_to?: string | null;
          category?: string;
          created_at?: string;
          description?: string | null;
          featured?: boolean;
          id?: string;
          mark?: string | null;
          model_tag?: string | null;
          name?: string;
          tier?: string;
          vendor?: string | null;
        };
        Relationships: [];
      };
      chats: {
        Row: {
          assistant_type: string;
          created_at: string;
          id: string;
          model: string;
          pinned: boolean;
          provider_id: string | null;
          system_context: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          assistant_type?: string;
          created_at?: string;
          id?: string;
          model?: string;
          pinned?: boolean;
          provider_id?: string | null;
          system_context?: string | null;
          title?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          assistant_type?: string;
          created_at?: string;
          id?: string;
          model?: string;
          pinned?: boolean;
          provider_id?: string | null;
          system_context?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chats_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "ai_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      feature_access: {
        Row: {
          daily_limit: number;
          display_name: string;
          features: string[];
          monthly_price_cents: number;
          plan: string;
          updated_at: string;
        };
        Insert: {
          daily_limit: number;
          display_name: string;
          features?: string[];
          monthly_price_cents?: number;
          plan: string;
          updated_at?: string;
        };
        Update: {
          daily_limit?: number;
          display_name?: string;
          features?: string[];
          monthly_price_cents?: number;
          plan?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          assistant_type: string | null;
          chat_id: string;
          content: string;
          created_at: string;
          id: string;
          model: string | null;
          role: string;
          system_context: string | null;
          user_id: string;
        };
        Insert: {
          assistant_type?: string | null;
          chat_id: string;
          content: string;
          created_at?: string;
          id?: string;
          model?: string | null;
          role: string;
          system_context?: string | null;
          user_id: string;
        };
        Update: {
          assistant_type?: string | null;
          chat_id?: string;
          content?: string;
          created_at?: string;
          id?: string;
          model?: string | null;
          role?: string;
          system_context?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_chat_id_fkey";
            columns: ["chat_id"];
            isOneToOne: false;
            referencedRelation: "chats";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          email: string | null;
          id: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          billing_provider: string;
          cancel_at_period_end: boolean;
          created_at: string;
          current_period_end: string | null;
          current_period_start: string | null;
          daily_limit: number;
          id: string;
          plan: string;
          seats: number;
          status: string;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          billing_provider?: string;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          daily_limit?: number;
          id?: string;
          plan?: string;
          seats?: number;
          status?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          billing_provider?: string;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          daily_limit?: number;
          id?: string;
          plan?: string;
          seats?: number;
          status?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          created_at: string;
          id: string;
          role: string;
          user_id: string;
          workspace_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role?: string;
          user_id: string;
          workspace_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: string;
          user_id?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_members_workspace_id_fkey";
            columns: ["workspace_id"];
            isOneToOne: false;
            referencedRelation: "team_workspaces";
            referencedColumns: ["id"];
          },
        ];
      };
      team_workspaces: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          owner_id: string;
          pooled_daily_limit: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id: string;
          pooled_daily_limit?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
          pooled_daily_limit?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      usage_logs: {
        Row: {
          assistant_type: string | null;
          chat_id: string | null;
          created_at: string;
          id: string;
          message_count: number;
          model: string | null;
          user_id: string;
        };
        Insert: {
          assistant_type?: string | null;
          chat_id?: string | null;
          created_at?: string;
          id?: string;
          message_count?: number;
          model?: string | null;
          user_id: string;
        };
        Update: {
          assistant_type?: string | null;
          chat_id?: string | null;
          created_at?: string;
          id?: string;
          message_count?: number;
          model?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "usage_logs_chat_id_fkey";
            columns: ["chat_id"];
            isOneToOne: false;
            referencedRelation: "chats";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_quota: {
        Args: { _assistant_type?: string; _chat_id?: string; _model: string };
        Returns: Json;
      };
      get_billing_state: { Args: never; Returns: Json };
      get_today_usage: { Args: { _user_id: string }; Returns: number };
      is_team_member: {
        Args: { _user_id: string; _workspace_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
