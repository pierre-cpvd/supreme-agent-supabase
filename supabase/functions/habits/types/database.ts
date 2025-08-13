// Database interface types for Supabase client
export type HabitFrequency = 'daily' | 'weekly' | 'monthly'

export interface Database {
  public: {
    Tables: {
      habits: {
        Row: {
          id: string
          user_id: string
          name: string
          description?: string
          category_id: string
          color: string
          target: number
          frequency: HabitFrequency
          streak: number
          longest_streak: number
          completed_dates: string[]
          is_active: boolean
          start_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string
          category_id: string
          color: string
          target: number
          frequency: HabitFrequency
          streak?: number
          longest_streak?: number
          completed_dates?: string[]
          is_active?: boolean
          start_date: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string
          category_id?: string
          color?: string
          target?: number
          frequency?: HabitFrequency
          streak?: number
          longest_streak?: number
          completed_dates?: string[]
          is_active?: boolean
          start_date?: string
          created_at?: string
          updated_at?: string
        }
      }
      habit_entries: {
        Row: {
          id: string
          habit_id: string
          user_id: string
          date: string
          completed: boolean
          value?: number
          notes?: string
          created_at: string
        }
        Insert: {
          id?: string
          habit_id: string
          user_id: string
          date: string
          completed?: boolean
          value?: number
          notes?: string
          created_at?: string
        }
        Update: {
          id?: string
          habit_id?: string
          user_id?: string
          date?: string
          completed?: boolean
          value?: number
          notes?: string
          created_at?: string
        }
      }
      habit_categories: {
        Row: {
          id: string
          name: string
          color: string
          icon: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          color: string
          icon: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          color?: string
          icon?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: {
      get_habit_stats: {
        Args: {
          user_uuid: string
        }
        Returns: {
          totalHabits: number
          completedToday: number
          currentStreaks: number
          longestStreak: number
          completionRate: number
        }
      }
    }
  }
}

// Computed types for easier usage
export type Habit = Database['public']['Tables']['habits']['Row']
export type HabitInsert = Database['public']['Tables']['habits']['Insert']
export type HabitUpdate = Database['public']['Tables']['habits']['Update']

export type HabitEntry = Database['public']['Tables']['habit_entries']['Row']
export type HabitEntryInsert = Database['public']['Tables']['habit_entries']['Insert']
export type HabitEntryUpdate = Database['public']['Tables']['habit_entries']['Update']

export type HabitCategory = Database['public']['Tables']['habit_categories']['Row']
export type HabitCategoryInsert = Database['public']['Tables']['habit_categories']['Insert']
export type HabitCategoryUpdate = Database['public']['Tables']['habit_categories']['Update']

// Extended types with relations
export interface HabitWithCategory extends Habit {
  habit_categories: HabitCategory
}

export interface HabitStats {
  totalHabits: number
  completedToday: number
  currentStreaks: number
  longestStreak: number
  completionRate: number
}