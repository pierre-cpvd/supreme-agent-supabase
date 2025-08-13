import type { RouteContext, UpdateHabitRequest } from '../types/index.ts'
import { createResponse, createErrorResponse } from '../utils/response.ts'
import { transformUpdateHabitRequest, transformHabitWithCategory } from '../utils/mappers.ts'

export async function handlePut(context: RouteContext): Promise<Response> {
  const { supabaseClient, userId, segments, request } = context
  
  if (!request) {
    return createErrorResponse('Request body required', 400)
  }

  const body = await request.json()

  // PUT /habits/{habitId} - Update habit
  if (segments.length === 1) {
    return await updateHabit(supabaseClient, userId, segments[0], body as UpdateHabitRequest)
  }

  return createErrorResponse('Not found', 404)
}

async function updateHabit(supabaseClient: any, userId: string, habitId: string, updates: UpdateHabitRequest): Promise<Response> {
  const transformedUpdates = transformUpdateHabitRequest(updates)
  const { data, error } = await supabaseClient
    .from('habits')
    .update(transformedUpdates)
    .eq('id', habitId)
    .eq('user_id', userId)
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

  return createResponse(transformHabitWithCategory(data))
}