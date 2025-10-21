// This file is generated from the Supabase schema
// Run `npx supabase gen types typescript --project-id lcnjjcdxelwzgvqpqakd` to regenerate

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      achievements: {
        Row: {
          badge_color: string
          category: string
          created_at: string
          criteria: Json
          description: string
          icon_url: string | null
          id: string
          is_active: boolean
          name: string
          points: number
          rarity: string
          title: string
        }
        Insert: {
          badge_color?: string
          category: string
          created_at?: string
          criteria: Json
          description: string
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          points?: number
          rarity?: string
          title: string
        }
        Update: {
          badge_color?: string
          category?: string
          created_at?: string
          criteria?: Json
          description?: string
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          points?: number
          rarity?: string
          title?: string
        }
      }
      app_settings: {
        Row: {
          category: string
          description: string | null
          is_public: boolean
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          category?: string
          description?: string | null
          is_public?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          category?: string
          description?: string | null
          is_public?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
      }
      attempt_answers: {
        Row: {
          answered_at: string | null
          attempt_id: string
          choice_change_count: number
          created_at: string
          first_viewed_at: string | null
          id: string
          is_answered: boolean
          is_correct: boolean | null
          is_flagged: boolean
          last_modified_at: string | null
          marks_awarded: number
          negative_marks_deducted: number
          question_id: string
          selected_choice_id: string | null
          time_spent_seconds: number
          updated_at: string
          visit_count: number
        }
        Insert: {
          answered_at?: string | null
          attempt_id: string
          choice_change_count?: number
          created_at?: string
          first_viewed_at?: string | null
          id?: string
          is_answered?: boolean
          is_correct?: boolean | null
          is_flagged?: boolean
          last_modified_at?: string | null
          marks_awarded?: number
          negative_marks_deducted?: number
          question_id: string
          selected_choice_id?: string | null
          time_spent_seconds?: number
          updated_at?: string
          visit_count?: number
        }
        Update: {
          answered_at?: string | null
          attempt_id?: string
          choice_change_count?: number
          created_at?: string
          first_viewed_at?: string | null
          id?: string
          is_answered?: boolean
          is_correct?: boolean | null
          is_flagged?: boolean
          last_modified_at?: string | null
          marks_awarded?: number
          negative_marks_deducted?: number
          question_id?: string
          selected_choice_id?: string | null
          time_spent_seconds?: number
          updated_at?: string
          visit_count?: number
        }
      }
      attempts: {
        Row: {
          allow_review: boolean
          auto_submitted_at: string | null
          average_time_per_question: number | null
          correct_answers: number
          created_at: string
          device_info: Json | null
          exam_id: string
          finished_at: string | null
          flagged_questions: number
          id: string
          incorrect_answers: number
          ip_address: unknown | null
          is_practice_mode: boolean
          max_possible_score: number
          percentage: number | null
          percentile: number | null
          randomize_choices: boolean
          randomize_questions: boolean
          rank_position: number | null
          session_data: Json | null
          show_answers: boolean
          started_at: string
          status: Database["public"]["Enums"]["attempt_status"]
          subject_id: string | null
          submitted_at: string | null
          time_limit_seconds: number | null
          topic_id: string | null
          total_questions: number
          total_score: number
          total_time_seconds: number | null
          unanswered_questions: number
          updated_at: string
          user_id: string
          attempt_name: string | null
        }
        Insert: {
          allow_review?: boolean
          auto_submitted_at?: string | null
          average_time_per_question?: number | null
          correct_answers?: number
          created_at?: string
          device_info?: Json | null
          exam_id: string
          finished_at?: string | null
          flagged_questions?: number
          id?: string
          incorrect_answers?: number
          ip_address?: unknown | null
          is_practice_mode?: boolean
          max_possible_score: number
          percentage?: number | null
          percentile?: number | null
          randomize_choices?: boolean
          randomize_questions?: boolean
          rank_position?: number | null
          session_data?: Json | null
          show_answers?: boolean
          started_at?: string
          status?: Database["public"]["Enums"]["attempt_status"]
          subject_id?: string | null
          submitted_at?: string | null
          time_limit_seconds?: number | null
          topic_id?: string | null
          total_questions: number
          total_score?: number
          total_time_seconds?: number | null
          unanswered_questions?: number
          updated_at?: string
          user_id: string
          attempt_name?: string | null
        }
        Update: {
          allow_review?: boolean
          auto_submitted_at?: string | null
          average_time_per_question?: number | null
          correct_answers?: number
          created_at?: string
          device_info?: Json | null
          exam_id?: string
          finished_at?: string | null
          flagged_questions?: number
          id?: string
          incorrect_answers?: number
          ip_address?: unknown | null
          is_practice_mode?: boolean
          max_possible_score?: number
          percentage?: number | null
          percentile?: number | null
          randomize_choices?: boolean
          randomize_questions?: boolean
          rank_position?: number | null
          session_data?: Json | null
          show_answers?: boolean
          started_at?: string
          status?: Database["public"]["Enums"]["attempt_status"]
          subject_id?: string | null
          submitted_at?: string | null
          time_limit_seconds?: number | null
          topic_id?: string | null
          total_questions?: number
          total_score?: number
          total_time_seconds?: number | null
          unanswered_questions?: number
          updated_at?: string
          user_id?: string
          attempt_name?: string | null
        }
      }
      audit_logs: {
        Row: {
          action: string
          changes_summary: string | null
          id: string
          ip_address: unknown | null
          new_values: Json | null
          old_values: Json | null
          request_id: string | null
          resource_id: string | null
          resource_type: string
          timestamp: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          changes_summary?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          request_id?: string | null
          resource_id?: string | null
          resource_type: string
          timestamp?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changes_summary?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          request_id?: string | null
          resource_id?: string | null
          resource_type?: string
          timestamp?: string
          user_agent?: string | null
          user_id?: string | null
        }
      }
      bulk_operations: {
        Row: {
          completed_at: string | null
          error_log: Json | null
          estimated_completion_at: string | null
          failed_items: number
          id: string
          initiated_by: string | null
          operation_type: string
          processed_items: number
          result_file_url: string | null
          result_summary: Json | null
          source_file_url: string | null
          started_at: string
          status: string
          successful_items: number
          total_items: number
        }
        Insert: {
          completed_at?: string | null
          error_log?: Json | null
          estimated_completion_at?: string | null
          failed_items?: number
          id?: string
          initiated_by?: string | null
          operation_type: string
          processed_items?: number
          result_file_url?: string | null
          result_summary?: Json | null
          source_file_url?: string | null
          started_at?: string
          status?: string
          successful_items?: number
          total_items: number
        }
        Update: {
          completed_at?: string | null
          error_log?: Json | null
          estimated_completion_at?: string | null
          failed_items?: number
          id?: string
          initiated_by?: string | null
          operation_type?: string
          processed_items?: number
          result_file_url?: string | null
          result_summary?: Json | null
          source_file_url?: string | null
          started_at?: string
          status?: string
          successful_items?: number
          total_items?: number
        }
      }
      content_reviews: {
        Row: {
          created_at: string
          id: string
          quality_score: number | null
          question_id: string
          review_notes: string | null
          review_status: string
          review_time_seconds: number | null
          reviewed_at: string | null
          reviewer_id: string | null
          suggested_changes: Json | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          quality_score?: number | null
          question_id: string
          review_notes?: string | null
          review_status?: string
          review_time_seconds?: number | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          suggested_changes?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          quality_score?: number | null
          question_id?: string
          review_notes?: string | null
          review_status?: string
          review_time_seconds?: number | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          suggested_changes?: Json | null
          updated_at?: string
        }
      }
      exams: {
        Row: {
          banner_url: string | null
          category: Database["public"]["Enums"]["exam_category"]
          conducting_body: string | null
          created_at: string
          description: string | null
          display_order: number
          eligibility_criteria: Json | null
          exam_pattern_info: Json | null
          featured: boolean
          full_name: string | null
          icon_url: string | null
          id: string
          is_active: boolean
          name: string
          official_website: string | null
          slug: string
          total_questions: number
          updated_at: string
        }
        Insert: {
          banner_url?: string | null
          category: Database["public"]["Enums"]["exam_category"]
          conducting_body?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          eligibility_criteria?: Json | null
          exam_pattern_info?: Json | null
          featured?: boolean
          full_name?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          official_website?: string | null
          slug: string
          total_questions?: number
          updated_at?: string
        }
        Update: {
          banner_url?: string | null
          category?: Database["public"]["Enums"]["exam_category"]
          conducting_body?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          eligibility_criteria?: Json | null
          exam_pattern_info?: Json | null
          featured?: boolean
          full_name?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          official_website?: string | null
          slug?: string
          total_questions?: number
          updated_at?: string
        }
      }
      question_choices: {
        Row: {
          choice_text: string
          choice_text_md: string | null
          created_at: string
          display_order: number
          explanation: string | null
          id: string
          image_alt_text: string | null
          image_url: string | null
          is_correct: boolean
          question_id: string
          updated_at: string
        }
        Insert: {
          choice_text: string
          choice_text_md?: string | null
          created_at?: string
          display_order: number
          explanation?: string | null
          id?: string
          image_alt_text?: string | null
          image_url?: string | null
          is_correct?: boolean
          question_id: string
          updated_at?: string
        }
        Update: {
          choice_text?: string
          choice_text_md?: string | null
          created_at?: string
          display_order?: number
          explanation?: string | null
          id?: string
          image_alt_text?: string | null
          image_url?: string | null
          is_correct?: boolean
          question_id?: string
          updated_at?: string
        }
      }
      question_revisions: {
        Row: {
          changes_summary: string | null
          id: string
          previous_data: Json | null
          question_id: string
          revised_at: string
          revised_by: string | null
          revision_number: number
        }
        Insert: {
          changes_summary?: string | null
          id?: string
          previous_data?: Json | null
          question_id: string
          revised_at?: string
          revised_by?: string | null
          revision_number: number
        }
        Update: {
          changes_summary?: string | null
          id?: string
          previous_data?: Json | null
          question_id?: string
          revised_at?: string
          revised_by?: string | null
          revision_number?: number
        }
      }
      questions: {
        Row: {
          ai_confidence_score: number | null
          ai_model: string | null
          ai_prompt: string | null
          ai_status: Database["public"]["Enums"]["ai_status"] | null
          archived_reason: string | null
          average_time_seconds: number | null
          correct_attempts: number
          created_at: string
          created_by: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"]
          difficulty_score: number | null
          exam_id: string
          explanation: string | null
          explanation_md: string | null
          featured: boolean
          generated_by_ai: boolean
          id: string
          image_alt_text: string | null
          image_url: string | null
          is_active: boolean
          is_archived: boolean
          marks: number
          negative_marks: number
          reviewed_at: string | null
          reviewed_by: string | null
          scraped_at: string | null
          scraper_source: string | null
          source_document_title: string | null
          source_page_number: number | null
          source_url: string | null
          statement: string
          statement_md: string | null
          status: Database["public"]["Enums"]["question_status"]
          subject_id: string | null
          tags: string[]
          time_limit_seconds: number | null
          topic_id: string | null
          total_attempts: number
          updated_at: string
          updated_by: string | null
          version: number
        }
        Insert: {
          ai_confidence_score?: number | null
          ai_model?: string | null
          ai_prompt?: string | null
          ai_status?: Database["public"]["Enums"]["ai_status"] | null
          archived_reason?: string | null
          average_time_seconds?: number | null
          correct_attempts?: number
          created_at?: string
          created_by?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          difficulty_score?: number | null
          exam_id: string
          explanation?: string | null
          explanation_md?: string | null
          featured?: boolean
          generated_by_ai?: boolean
          id?: string
          image_alt_text?: string | null
          image_url?: string | null
          is_active?: boolean
          is_archived?: boolean
          marks?: number
          negative_marks?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraped_at?: string | null
          scraper_source?: string | null
          source_document_title?: string | null
          source_page_number?: number | null
          source_url?: string | null
          statement: string
          statement_md?: string | null
          status?: Database["public"]["Enums"]["question_status"]
          subject_id?: string | null
          tags?: string[]
          time_limit_seconds?: number | null
          topic_id?: string | null
          total_attempts?: number
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          ai_confidence_score?: number | null
          ai_model?: string | null
          ai_prompt?: string | null
          ai_status?: Database["public"]["Enums"]["ai_status"] | null
          archived_reason?: string | null
          average_time_seconds?: number | null
          correct_attempts?: number
          created_at?: string
          created_by?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty_level"]
          difficulty_score?: number | null
          exam_id?: string
          explanation?: string | null
          explanation_md?: string | null
          featured?: boolean
          generated_by_ai?: boolean
          id?: string
          image_alt_text?: string | null
          image_url?: string | null
          is_active?: boolean
          is_archived?: boolean
          marks?: number
          negative_marks?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraped_at?: string | null
          scraper_source?: string | null
          source_document_title?: string | null
          source_page_number?: number | null
          source_url?: string | null
          statement?: string
          statement_md?: string | null
          status?: Database["public"]["Enums"]["question_status"]
          subject_id?: string | null
          tags?: string[]
          time_limit_seconds?: number | null
          topic_id?: string | null
          total_attempts?: number
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
      }
      rate_limits: {
        Row: {
          endpoint: string
          id: string
          identifier: string
          requests_count: number
          window_end: string
          window_start: string
        }
        Insert: {
          endpoint: string
          id?: string
          identifier: string
          requests_count?: number
          window_end: string
          window_start?: string
        }
        Update: {
          endpoint?: string
          id?: string
          identifier?: string
          requests_count?: number
          window_end?: string
          window_start?: string
        }
      }
      study_streaks: {
        Row: {
          exams_practiced: string[]
          id: string
          questions_attempted: number
          streak_date: string
          time_spent_seconds: number
          user_id: string
        }
        Insert: {
          exams_practiced?: string[]
          id?: string
          questions_attempted?: number
          streak_date: string
          time_spent_seconds?: number
          user_id: string
        }
        Update: {
          exams_practiced?: string[]
          id?: string
          questions_attempted?: number
          streak_date?: string
          time_spent_seconds?: number
          user_id?: string
        }
      }
      subjects: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          exam_id: string
          icon_url: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          total_questions: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          exam_id: string
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          total_questions?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          exam_id?: string
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          total_questions?: number
          updated_at?: string
        }
      }
      topics: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          name: string
          slug: string
          subject_id: string
          total_questions: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          slug: string
          subject_id: string
          total_questions?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          subject_id?: string
          total_questions?: number
          updated_at?: string
        }
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string
          id: string
          progress_data: Json | null
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string
          id?: string
          progress_data?: Json | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string
          id?: string
          progress_data?: Json | null
          user_id?: string
        }
      }
      user_analytics: {
        Row: {
          average_score: number | null
          average_time_per_question: number | null
          best_score: number | null
          correct_answers: number
          created_at: string
          current_streak: number
          easy_questions_accuracy: number | null
          exam_id: string | null
          fastest_correct_answer_seconds: number | null
          hard_questions_accuracy: number | null
          id: string
          improvement_rate: number | null
          last_activity_date: string | null
          longest_streak: number
          medium_questions_accuracy: number | null
          recommended_topics: string[]
          strong_topics: string[]
          subject_id: string | null
          topic_id: string | null
          total_attempts: number
          total_questions_attempted: number
          total_time_spent_seconds: number
          updated_at: string
          user_id: string
          weak_topics: string[]
        }
        Insert: {
          average_score?: number | null
          average_time_per_question?: number | null
          best_score?: number | null
          correct_answers?: number
          created_at?: string
          current_streak?: number
          easy_questions_accuracy?: number | null
          exam_id?: string | null
          fastest_correct_answer_seconds?: number | null
          hard_questions_accuracy?: number | null
          id?: string
          improvement_rate?: number | null
          last_activity_date?: string | null
          longest_streak?: number
          medium_questions_accuracy?: number | null
          recommended_topics?: string[]
          strong_topics?: string[]
          subject_id?: string | null
          topic_id?: string | null
          total_attempts?: number
          total_questions_attempted?: number
          total_time_spent_seconds?: number
          updated_at?: string
          user_id: string
          weak_topics?: string[]
        }
        Update: {
          average_score?: number | null
          average_time_per_question?: number | null
          best_score?: number | null
          correct_answers?: number
          created_at?: string
          current_streak?: number
          easy_questions_accuracy?: number | null
          exam_id?: string | null
          fastest_correct_answer_seconds?: number | null
          hard_questions_accuracy?: number | null
          id?: string
          improvement_rate?: number | null
          last_activity_date?: string | null
          longest_streak?: number
          medium_questions_accuracy?: number | null
          recommended_topics?: string[]
          strong_topics?: string[]
          subject_id?: string | null
          topic_id?: string | null
          total_attempts?: number
          total_questions_attempted?: number
          total_time_spent_seconds?: number
          updated_at?: string
          user_id?: string
          weak_topics?: string[]
        }
      }
      user_preferences: {
        Row: {
          created_at: string
          daily_goal: number
          email_notifications: boolean
          id: string
          leaderboard_visible: boolean
          performance_insights: boolean
          preferred_difficulty: Database["public"]["Enums"]["difficulty_level"]
          push_notifications: boolean
          reduced_motion: boolean
          study_reminders: boolean
          theme: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_goal?: number
          email_notifications?: boolean
          id?: string
          leaderboard_visible?: boolean
          performance_insights?: boolean
          preferred_difficulty?: Database["public"]["Enums"]["difficulty_level"]
          push_notifications?: boolean
          reduced_motion?: boolean
          study_reminders?: boolean
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_goal?: number
          email_notifications?: boolean
          id?: string
          leaderboard_visible?: boolean
          performance_insights?: boolean
          preferred_difficulty?: Database["public"]["Enums"]["difficulty_level"]
          push_notifications?: boolean
          reduced_motion?: boolean
          study_reminders?: boolean
          theme?: string
          updated_at?: string
          user_id?: string
        }
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          email_verified: boolean
          full_name: string
          id: string
          is_active: boolean
          phone_number: string | null
          phone_verified: boolean
          preferred_language: string
          role: Database["public"]["Enums"]["user_role"]
          timezone: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          email_verified?: boolean
          full_name: string
          id: string
          is_active?: boolean
          phone_number?: string | null
          phone_verified?: boolean
          preferred_language?: string
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          email_verified?: boolean
          full_name?: string
          id?: string
          is_active?: boolean
          phone_number?: string | null
          phone_verified?: boolean
          preferred_language?: string
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      ai_status: "draft" | "reviewed" | "published" | "rejected"
      attempt_status: "in_progress" | "completed" | "abandoned" | "timeout"
      difficulty_level: "easy" | "medium" | "hard"
      exam_category: "ssc" | "banking" | "upsc" | "railway" | "state" | "engineering" | "other"
      question_status: "draft" | "reviewed" | "published" | "rejected" | "archived"
      user_role: "student" | "admin" | "moderator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}