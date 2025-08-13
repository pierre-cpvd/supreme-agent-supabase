import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import type { RouteContext } from './types/index.ts'
import { authenticateUser } from './utils/auth.ts'
import { createCorsResponse, createErrorResponse } from './utils/response.ts'
import { handleGet, handlePost, handlePut, handleDelete } from './handlers/index.ts'

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return createCorsResponse()
  }

  try {
    // Authenticate user and get Supabase client
    const { user, supabaseClient } = await authenticateUser(req)

    const url = new URL(req.url)
    const pathSegments = url.pathname.split('/').filter(Boolean)
    
    // Remove 'functions', 'v1', and 'habits' from path segments
    const routeSegments = pathSegments.slice(3)

    // Create context object
    const context: RouteContext = {
      supabaseClient,
      userId: user.id,
      segments: routeSegments,
      searchParams: url.searchParams,
      request: ['POST', 'PUT'].includes(req.method) ? req : undefined,
    }

    // Route to appropriate handler
    switch (req.method) {
      case 'GET':
        return await handleGet(context)
      
      case 'POST':
        return await handlePost({ ...context, request: req })
      
      case 'PUT':
        return await handlePut({ ...context, request: req })
      
      case 'DELETE':
        return await handleDelete(context)
      
      default:
        return createErrorResponse('Method not allowed', 405)
    }
  } catch (error) {
    console.error('Function error:', error)
    
    if (error.message === 'Missing authorization header' || error.message === 'Invalid token') {
      return createErrorResponse(error.message, 401)
    }
    
    return createErrorResponse('Internal server error', 500)
  }
})

