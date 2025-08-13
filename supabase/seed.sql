-- Seed data for Supreme Agent Habit Tracker
-- This file contains initial data to populate the database after migrations

-- Insert default habit categories
INSERT INTO public.habit_categories (id, name, color, icon) VALUES
  ('health', 'Health', '#10b981', 'heart'),
  ('productivity', 'Productivity', '#3b82f6', 'briefcase'),
  ('learning', 'Learning', '#8b5cf6', 'book'),
  ('fitness', 'Fitness', '#f59e0b', 'dumbbell'),
  ('mindfulness', 'Mindfulness', '#ec4899', 'brain'),
  ('social', 'Social', '#06b6d4', 'users')
ON CONFLICT (id) DO NOTHING;

-- You can add sample habits and entries here for development/testing
-- Note: These should use placeholder user IDs that match your test auth users

-- Example: Sample habits for testing (uncomment and modify user_id as needed)
-- INSERT INTO public.habits (user_id, name, description, category_id, color, target, frequency, start_date) VALUES
--   ('00000000-0000-0000-0000-000000000000'::UUID, 'Morning Exercise', '30 minutes of cardio or strength training', 'fitness', '#f59e0b', 1, 'daily', '2024-01-01'),
--   ('00000000-0000-0000-0000-000000000000'::UUID, 'Read Technical Books', 'Read for at least 20 minutes', 'learning', '#8b5cf6', 1, 'daily', '2024-01-01'),
--   ('00000000-0000-0000-0000-000000000000'::UUID, 'Meditation', 'Daily mindfulness practice', 'mindfulness', '#ec4899', 1, 'daily', '2024-01-01')
-- ON CONFLICT DO NOTHING;

-- Example: Sample habit entries for testing
-- INSERT INTO public.habit_entries (habit_id, user_id, date, completed, notes) VALUES
--   ((SELECT id FROM public.habits WHERE name = 'Morning Exercise' LIMIT 1), '00000000-0000-0000-0000-000000000000'::UUID, CURRENT_DATE - INTERVAL '2 days', true, 'Great workout session'),
--   ((SELECT id FROM public.habits WHERE name = 'Morning Exercise' LIMIT 1), '00000000-0000-0000-0000-000000000000'::UUID, CURRENT_DATE - INTERVAL '1 day', true, 'Short but effective'),
--   ((SELECT id FROM public.habits WHERE name = 'Read Technical Books' LIMIT 1), '00000000-0000-0000-0000-000000000000'::UUID, CURRENT_DATE - INTERVAL '1 day', true, 'Finished chapter on PostgreSQL'),
--   ((SELECT id FROM public.habits WHERE name = 'Meditation' LIMIT 1), '00000000-0000-0000-0000-000000000000'::UUID, CURRENT_DATE, true, '15 minutes of guided meditation')
-- ON CONFLICT (habit_id, date) DO NOTHING;