import type { Habit as DbHabit, HabitEntry as DbHabitEntry, HabitWithCategory as DbHabitWithCategory } from '../types/database.ts'

// Transform database habit to API response format (snake_case to camelCase)
export function transformHabit(dbHabit: DbHabit): any {
  return {
    id: dbHabit.id,
    name: dbHabit.name,
    description: dbHabit.description,
    category: dbHabit.category_id,
    color: dbHabit.color,
    target: dbHabit.target,
    frequency: dbHabit.frequency,
    streak: dbHabit.streak,
    longestStreak: dbHabit.longest_streak,
    completedDates: dbHabit.completed_dates,
    isActive: dbHabit.is_active,
    startDate: dbHabit.start_date,
    createdAt: dbHabit.created_at,
    updatedAt: dbHabit.updated_at
  }
}

// Transform database habit with category to API response format
export function transformHabitWithCategory(dbHabit: DbHabitWithCategory): any {
  return {
    id: dbHabit.id,
    name: dbHabit.name,
    description: dbHabit.description,
    category: dbHabit.category_id,
    color: dbHabit.color,
    target: dbHabit.target,
    frequency: dbHabit.frequency,
    streak: dbHabit.streak,
    longestStreak: dbHabit.longest_streak,
    completedDates: dbHabit.completed_dates,
    isActive: dbHabit.is_active,
    startDate: dbHabit.start_date,
    createdAt: dbHabit.created_at,
    updatedAt: dbHabit.updated_at
  }
}

// Transform database habit entry to API response format
export function transformHabitEntry(dbEntry: DbHabitEntry): any {
  return {
    id: dbEntry.id,
    habitId: dbEntry.habit_id,
    date: dbEntry.date,
    completed: dbEntry.completed,
    value: dbEntry.value,
    notes: dbEntry.notes,
    createdAt: dbEntry.created_at
  }
}

// Transform API request to database format (camelCase to snake_case)
export function transformCreateHabitRequest(apiRequest: any): any {
  return {
    name: apiRequest.name,
    description: apiRequest.description,
    category_id: apiRequest.category,
    color: apiRequest.color,
    target: apiRequest.target,
    frequency: apiRequest.frequency,
    start_date: apiRequest.startDate
  }
}

export function transformUpdateHabitRequest(apiRequest: any): any {
  const transformed: any = {}
  
  if (apiRequest.name !== undefined) transformed.name = apiRequest.name
  if (apiRequest.description !== undefined) transformed.description = apiRequest.description
  if (apiRequest.category !== undefined) transformed.category_id = apiRequest.category
  if (apiRequest.color !== undefined) transformed.color = apiRequest.color
  if (apiRequest.target !== undefined) transformed.target = apiRequest.target
  if (apiRequest.frequency !== undefined) transformed.frequency = apiRequest.frequency
  if (apiRequest.isActive !== undefined) transformed.is_active = apiRequest.isActive
  
  return transformed
}