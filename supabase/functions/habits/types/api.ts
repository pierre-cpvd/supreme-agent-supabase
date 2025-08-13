import type { HabitFrequency, Habit, HabitEntry, HabitStats, HabitWithCategory } from './database.ts'

// Request types
export interface CreateHabitRequest {
  name: string
  description?: string
  category_id: string
  color: string
  target: number
  frequency: HabitFrequency
  start_date: string
}

export interface UpdateHabitRequest {
  name?: string
  description?: string
  category_id?: string
  color?: string
  target?: number
  frequency?: HabitFrequency
  is_active?: boolean
}

export interface ToggleHabitRequest {
  date?: string
}

// Response types
export interface HabitListResponse {
  habits: HabitWithCategory[]
  total: number
}

export interface HabitEntriesResponse {
  entries: HabitEntry[]
}

export interface ErrorResponse {
  error: string
  details?: any
}

// Query parameter types
export interface HabitQueryParams {
  category?: string
  frequency?: HabitFrequency
  isActive?: string
}

export interface HabitEntriesQueryParams {
  startDate?: string
  endDate?: string
}

// API response wrapper types
export type ApiResponse<T> = {
  data: T
  status: number
} | {
  error: string
  status: number
}

// Route handler types
export interface RouteContext {
  supabaseClient: any
  userId: string
  segments: string[]
  searchParams: URLSearchParams
  request?: Request
}

// HTTP method types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS'

// CORS configuration
export interface CorsHeaders {
  'Access-Control-Allow-Origin': string
  'Access-Control-Allow-Headers': string
  'Access-Control-Allow-Methods': string
  'Access-Control-Max-Age': string
}