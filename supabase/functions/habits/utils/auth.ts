import { createClient } from 'jsr:@supabase/supabase-js@2'
import type { Database } from '../types/index.ts'
import { createErrorResponse } from './response.ts'

export async function createSupabaseClient(request: Request) {
  const supabaseClient = createClient<Database>(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    {
      global: {
        headers: { Authorization: request.headers.get('Authorization')! },
      },
    }
  )

  return supabaseClient
}

export async function authenticateUser(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader) {
    throw new Error('Missing authorization header')
  }

  const supabaseClient = await createSupabaseClient(request)
  const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
  
  if (userError || !user) {
    throw new Error('Invalid token')
  }

  return { user, supabaseClient }
}