import type { RouteContext, CreateHabitRequest, ToggleHabitRequest } from '../types/index.ts'
import { createResponse, createErrorResponse } from '../utils/response.ts'
import { transformCreateHabitRequest, transformHabitWithCategory, transformHabitEntry } from '../utils/mappers.ts'

export async function handlePost(context: RouteContext): Promise<Response> {
  const { supabaseClient, userId, segments, request } = context
  
  if (!request) {
    return createErrorResponse('Request body required', 400)
  }

  const body = await request.json()

  // POST /habits - Create new habit
  if (segments.length === 0) {
    return await createHabit(supabaseClient, userId, body as CreateHabitRequest)
  }

  // POST /habits/{habitId}/toggle - Toggle habit completion
  if (segments.length === 2 && segments[1] === 'toggle') {
    return await toggleHabitCompletion(supabaseClient, userId, segments[0], body as ToggleHabitRequest)
  }

  return createErrorResponse('Not found', 404)
}

async function createHabit(supabaseClient: any, userId: string, habitData: CreateHabitRequest): Promise<Response> {
  const transformedData = transformCreateHabitRequest(habitData)
  const fullHabitData = {
    ...transformedData,
    user_id: userId,
    streak: 0,
    longest_streak: 0,
    completed_dates: [],
    is_active: true,
  }

  const { data, error } = await supabaseClient
    .from('habits')
    .insert([fullHabitData])
    .select(`
      *,
      habit_categories (
        id,
        name,
        color,
        icon
      )
    `)
    .single()

  if (error) {
    return createErrorResponse(error.message, 400)
  }

  return createResponse(transformHabitWithCategory(data), 201)
}

async function toggleHabitCompletion(supabaseClient: any, userId: string, habitId: string, body: ToggleHabitRequest): Promise<Response> {
  const date = body.date || new Date().toISOString().split('T')[0]

  // Check if entry exists
  const { data: existingEntry } = await supabaseClient
    .from('habit_entries')
    .select('*')
    .eq('habit_id', habitId)
    .eq('user_id', userId)
    .eq('date', date)
    .single()

  let result
  if (existingEntry) {
    // Update existing entry
    const { data, error } = await supabaseClient
      .from('habit_entries')
      .update({ completed: !existingEntry.completed })
      .eq('id', existingEntry.id)
      .select('*')
      .single()

    if (error) {
      return createErrorResponse(error.message, 400)
    }
    result = data
  } else {
    // Create new entry
    const { data, error } = await supabaseClient
      .from('habit_entries')
      .insert([{
        habit_id: habitId,
        user_id: userId,
        date,
        completed: true,
      }])
      .select('*')
      .single()

    if (error) {
      return createErrorResponse(error.message, 400)
    }
    result = data
  }

  return createResponse(transformHabitEntry(result))
}