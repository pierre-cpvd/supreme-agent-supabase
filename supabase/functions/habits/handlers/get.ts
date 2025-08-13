import type { RouteContext, HabitQueryParams, HabitEntriesQueryParams } from '../types/index.ts'
import { createResponse, createErrorResponse } from '../utils/response.ts'
import { transformHabitWithCategory, transformHabitEntry } from '../utils/mappers.ts'

export async function handleGet(context: RouteContext): Promise<Response> {
  const { supabaseClient, userId, segments, searchParams } = context

  // GET /habits - List all habits
  if (segments.length === 0) {
    return await getHabitsList(supabaseClient, userId, searchParams)
  }

  // GET /habits/stats - Get habit statistics
  if (segments.length === 1 && segments[0] === 'stats') {
    return await getHabitsStats(supabaseClient, userId)
  }

  // GET /habits/{habitId} - Get specific habit
  if (segments.length === 1) {
    return await getHabitById(supabaseClient, userId, segments[0])
  }

  // GET /habits/{habitId}/entries - Get habit entries
  if (segments.length === 2 && segments[1] === 'entries') {
    return await getHabitEntries(supabaseClient, userId, segments[0], searchParams)
  }

  return createErrorResponse('Not found', 404)
}

async function getHabitsList(supabaseClient: any, userId: string, searchParams: URLSearchParams): Promise<Response> {
  let query = supabaseClient
    .from('habits')
    .select(`
      *,
      habit_categories (
        id,
        name,
        color,
        icon
      )
    `)
    .eq('user_id', userId)

  // Apply filters
  const category = searchParams.get('category')
  const frequency = searchParams.get('frequency')
  const isActive = searchParams.get('isActive')

  if (category) {
    query = query.eq('category_id', category)
  }
  if (frequency) {
    query = query.eq('frequency', frequency)
  }
  if (isActive !== null) {
    query = query.eq('is_active', isActive === 'true')
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) {
    return createErrorResponse(error.message, 400)
  }

  const transformedHabits = data.map(transformHabitWithCategory)
  return createResponse({ habits: transformedHabits, total: transformedHabits.length })
}

async function getHabitsStats(supabaseClient: any, userId: string): Promise<Response> {
  const { data, error } = await supabaseClient.rpc('get_habit_stats', { user_uuid: userId })

  if (error) {
    return createErrorResponse(error.message, 400)
  }

  return createResponse(data)
}

async function getHabitById(supabaseClient: any, userId: string, habitId: string): Promise<Response> {
  const { data, error } = await supabaseClient
    .from('habits')
    .select(`
      *,
      habit_categories (
        id,
        name,
        color,
        icon
      )
    `)
    .eq('id', habitId)
    .eq('user_id', userId)
    .single()

  if (error) {
    return createErrorResponse(error.message, 404)
  }

  return createResponse(transformHabitWithCategory(data))
}

async function getHabitEntries(supabaseClient: any, userId: string, habitId: string, searchParams: URLSearchParams): Promise<Response> {
  let query = supabaseClient
    .from('habit_entries')
    .select('*')
    .eq('habit_id', habitId)
    .eq('user_id', userId)

  const startDate = searchParams.get('startDate')
  const endDate = searchParams.get('endDate')

  if (startDate) {
    query = query.gte('date', startDate)
  }
  if (endDate) {
    query = query.lte('date', endDate)
  }

  const { data, error } = await query.order('date', { ascending: false })

  if (error) {
    return createErrorResponse(error.message, 400)
  }

  const transformedEntries = data.map(transformHabitEntry)
  return createResponse({ entries: transformedEntries })
}