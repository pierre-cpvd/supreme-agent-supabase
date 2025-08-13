import type { RouteContext } from '../types/index.ts'
import { createEmptyResponse, createErrorResponse } from '../utils/response.ts'

export async function handleDelete(context: RouteContext): Promise<Response> {
  const { supabaseClient, userId, segments } = context

  // DELETE /habits/{habitId} - Delete habit
  if (segments.length === 1) {
    return await deleteHabit(supabaseClient, userId, segments[0])
  }

  return createErrorResponse('Not found', 404)
}

async function deleteHabit(supabaseClient: any, userId: string, habitId: string): Promise<Response> {
  // Soft delete: mark as inactive instead of hard delete
  const { error } = await supabaseClient
    .from('habits')
    .update({ is_active: false })
    .eq('id', habitId)
    .eq('user_id', userId)

  if (error) {
    return createErrorResponse(error.message, 400)
  }

  return createEmptyResponse(204)
}