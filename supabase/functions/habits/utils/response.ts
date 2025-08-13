import type { ErrorResponse, CorsHeaders } from '../types/index.ts'

const corsHeaders: CorsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

export function createResponse<T>(
  data: T, 
  status: number = 200
): Response {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  )
}

export function createErrorResponse(
  error: string, 
  status: number = 400,
  details?: any
): Response {
  const errorResponse: ErrorResponse = { error, details }
  return createResponse(errorResponse, status)
}

export function createEmptyResponse(status: number = 204): Response {
  return new Response(null, {
    status,
    headers: corsHeaders,
  })
}

export function createCorsResponse(): Response {
  return new Response('ok', { 
    status: 200,
    headers: corsHeaders 
  })
}

export { corsHeaders }