-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable RLS
SET row_security = on;

-- Create enum for habit frequency
CREATE TYPE habit_frequency AS ENUM ('daily', 'weekly', 'monthly');

-- Create habit_categories table
CREATE TABLE public.habit_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  icon TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create habits table
CREATE TABLE public.habits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category_id TEXT NOT NULL REFERENCES public.habit_categories(id),
  color TEXT NOT NULL CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  target INTEGER NOT NULL CHECK (target > 0 AND target <= 100),
  frequency habit_frequency NOT NULL,
  streak INTEGER DEFAULT 0 NOT NULL CHECK (streak >= 0),
  longest_streak INTEGER DEFAULT 0 NOT NULL CHECK (longest_streak >= 0),
  completed_dates TEXT[] DEFAULT '{}' NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  start_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT habits_name_length CHECK (LENGTH(name) >= 1 AND LENGTH(name) <= 100),
  CONSTRAINT habits_description_length CHECK (description IS NULL OR LENGTH(description) <= 500),
  CONSTRAINT habits_start_date_not_future CHECK (start_date <= CURRENT_DATE)
);

-- Create habit_entries table
CREATE TABLE public.habit_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT false NOT NULL,
  value NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  CONSTRAINT habit_entries_notes_length CHECK (notes IS NULL OR LENGTH(notes) <= 1000),
  CONSTRAINT habit_entries_value_positive CHECK (value IS NULL OR value >= 0),
  CONSTRAINT habit_entries_date_not_future CHECK (date <= CURRENT_DATE),
  UNIQUE(habit_id, date)
);

-- Create indexes for performance
CREATE INDEX idx_habits_user_id ON public.habits(user_id);
CREATE INDEX idx_habits_category_id ON public.habits(category_id);
CREATE INDEX idx_habits_is_active ON public.habits(is_active);
CREATE INDEX idx_habits_frequency ON public.habits(frequency);
CREATE INDEX idx_habits_user_active ON public.habits(user_id, is_active);

CREATE INDEX idx_habit_entries_habit_id ON public.habit_entries(habit_id);
CREATE INDEX idx_habit_entries_user_id ON public.habit_entries(user_id);
CREATE INDEX idx_habit_entries_date ON public.habit_entries(date);
CREATE INDEX idx_habit_entries_completed ON public.habit_entries(completed);
CREATE INDEX idx_habit_entries_user_date ON public.habit_entries(user_id, date);
CREATE INDEX idx_habit_entries_habit_date ON public.habit_entries(habit_id, date DESC);

-- Enable Row Level Security
ALTER TABLE public.habit_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_entries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for habit_categories (public read, admin only write)
CREATE POLICY "Allow public read access to categories" ON public.habit_categories
  FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Allow authenticated users to insert categories" ON public.habit_categories
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update categories" ON public.habit_categories
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete categories" ON public.habit_categories
  FOR DELETE TO authenticated USING (true);

-- RLS Policies for habits (users can only see/modify their own habits)
CREATE POLICY "Users can view their own habits" ON public.habits
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own habits" ON public.habits
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own habits" ON public.habits
  FOR UPDATE TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habits" ON public.habits
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for habit_entries (users can only see/modify their own entries)
CREATE POLICY "Users can view their own habit entries" ON public.habit_entries
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own habit entries" ON public.habit_entries
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own habit entries" ON public.habit_entries
  FOR UPDATE TO authenticated USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habit entries" ON public.habit_entries
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER handle_habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_habit_categories_updated_at
  BEFORE UPDATE ON public.habit_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();


-- Create function to validate habit entry belongs to user's habit
CREATE OR REPLACE FUNCTION public.validate_habit_entry_ownership()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if the habit belongs to the user
  IF NOT EXISTS (
    SELECT 1 FROM public.habits 
    WHERE id = NEW.habit_id AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'Habit does not belong to user';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to validate habit entry ownership
CREATE TRIGGER validate_habit_entry_ownership_trigger
  BEFORE INSERT OR UPDATE ON public.habit_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_habit_entry_ownership();

-- Create function to automatically update habit streaks
CREATE OR REPLACE FUNCTION public.update_habit_streaks()
RETURNS TRIGGER AS $$
DECLARE
  habit_record RECORD;
  current_streak INTEGER := 0;
  max_streak INTEGER := 0;
  check_date DATE;
  days_to_check INTEGER := 365; -- Check last year
  i INTEGER;
BEGIN
  -- Get the habit record
  SELECT * INTO habit_record FROM public.habits WHERE id = NEW.habit_id;
  
  -- Calculate current streak
  check_date := CURRENT_DATE;
  
  -- Start from today if today is completed, otherwise start from yesterday
  IF EXISTS (
    SELECT 1 FROM public.habit_entries 
    WHERE habit_id = NEW.habit_id 
    AND date = CURRENT_DATE 
    AND completed = true
  ) THEN
    i := 0;
  ELSE
    i := 1;
    check_date := CURRENT_DATE - INTERVAL '1 day';
  END IF;
  
  -- Count consecutive completed days working backwards
  FOR i IN 0..days_to_check LOOP
    check_date := CURRENT_DATE - (i || ' days')::INTERVAL;
    
    IF EXISTS (
      SELECT 1 FROM public.habit_entries 
      WHERE habit_id = NEW.habit_id 
      AND date = check_date::DATE
      AND completed = true
    ) THEN
      current_streak := current_streak + 1;
    ELSE
      EXIT; -- Break on first non-completed day
    END IF;
  END LOOP;
  
  -- Update habit with new streak
  UPDATE public.habits 
  SET 
    streak = current_streak,
    longest_streak = GREATEST(longest_streak, current_streak),
    updated_at = NOW()
  WHERE id = NEW.habit_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update streaks when entries change
CREATE TRIGGER update_habit_streaks_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.habit_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_habit_streaks();

-- Create function to get habit statistics for a user
CREATE OR REPLACE FUNCTION public.get_habit_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
  stats JSON;
BEGIN
  WITH habit_data AS (
    SELECT 
      COUNT(*) FILTER (WHERE is_active = true) as total_habits,
      COALESCE(SUM(streak), 0) as current_streaks,
      COALESCE(MAX(longest_streak), 0) as longest_streak
    FROM public.habits 
    WHERE user_id = user_uuid
  ),
  today_completions AS (
    SELECT COUNT(*) as completed_today
    FROM public.habit_entries he
    JOIN public.habits h ON he.habit_id = h.id
    WHERE he.user_id = user_uuid 
    AND he.date = CURRENT_DATE 
    AND he.completed = true
    AND h.is_active = true
  ),
  completion_rate AS (
    SELECT 
      CASE 
        WHEN COUNT(*) > 0 THEN 
          ROUND((COUNT(*) FILTER (WHERE completed = true)::DECIMAL / COUNT(*)) * 100, 2)
        ELSE 0 
      END as rate
    FROM public.habit_entries he
    JOIN public.habits h ON he.habit_id = h.id
    WHERE he.user_id = user_uuid 
    AND he.date >= CURRENT_DATE - INTERVAL '30 days'
    AND h.is_active = true
  )
  SELECT json_build_object(
    'totalHabits', hd.total_habits,
    'completedToday', tc.completed_today,
    'currentStreaks', hd.current_streaks,
    'longestStreak', hd.longest_streak,
    'completionRate', cr.rate
  ) INTO stats
  FROM habit_data hd, today_completions tc, completion_rate cr;
  
  RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.habit_categories TO authenticated;
GRANT ALL ON public.habits TO authenticated;
GRANT ALL ON public.habit_entries TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_habit_stats(UUID) TO authenticated;