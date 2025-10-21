import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createSupabaseServer } from '@/lib/supabase'

// Standard API response type
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Standard error codes
export const ApiErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_REQUIRED: 'AUTHENTICATION_REQUIRED',
  AUTHORIZATION_FAILED: 'AUTHORIZATION_FAILED',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
} as const

// Helper to create consistent API responses
export function createApiResponse<T>(
  success: boolean,
  data?: T,
  error?: ApiResponse['error'],
  pagination?: ApiResponse['pagination']
): ApiResponse<T> {
  return {
    success,
    ...(data !== undefined && { data }),
    ...(error && { error }),
    ...(pagination && { pagination }),
  }
}

// Helper to create error responses
export function createErrorResponse(
  code: keyof typeof ApiErrorCodes,
  message: string,
  details?: any,
  status = 400
): NextResponse<ApiResponse> {
  return NextResponse.json(
    createApiResponse(false, undefined, { code, message, details }),
    { status }
  )
}

// Helper to create success responses
export function createSuccessResponse<T>(
  data: T,
  pagination?: ApiResponse['pagination'],
  status = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    createApiResponse(true, data, undefined, pagination),
    { status }
  )
}

// Middleware wrapper for API routes
export function withApiHandler(
  handler: (req: NextRequest, context: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, context: any) => {
    try {
      return await handler(req, context)
    } catch (error) {
      console.error('API Error:', error)
      
      if (error instanceof z.ZodError) {
        return createErrorResponse(
          'VALIDATION_ERROR',
          'Validation failed',
          error.errors
        )
      }
      
      if (error instanceof Error) {
        return createErrorResponse(
          'INTERNAL_SERVER_ERROR',
          error.message
        )
      }
      
      return createErrorResponse(
        'INTERNAL_SERVER_ERROR',
        'An unexpected error occurred'
      )
    }
  }
}

// Authentication middleware  
export async function withAuth(
  req: NextRequest,
  handler: (user: any) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const { user } = await requireAuth(req)
    return handler(user)
  } catch (error: any) {
    return error
  }
}

export async function withRoleCheck(
  user: any,
  allowedRoles: string[],
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const supabase = createSupabaseServer()
  
  try {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    
    if (!profile || !allowedRoles.includes((profile as any).role)) {
      return createErrorResponse(
        'AUTHORIZATION_FAILED',
        'Insufficient permissions',
        undefined,
        403
      )
    }
    
    return handler()
  } catch (error) {
    return createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      'Authorization check failed'
    )
  }
}

export function handleApiError(error: unknown, defaultMessage = 'An error occurred'): NextResponse {
  console.error('API Error:', error)

  if (error instanceof z.ZodError) {
    return createErrorResponse(
      'VALIDATION_ERROR',
      'Validation failed',
      error.errors
    )
  }

  if (error instanceof Error) {
    return createErrorResponse(
      'INTERNAL_SERVER_ERROR',
      error.message
    )
  }

  return createErrorResponse(
    'INTERNAL_SERVER_ERROR',
    defaultMessage
  )
}

// Authentication middleware
export async function requireAuth(_: NextRequest, allowedRoles?: string[]) {
  const supabase = createSupabaseServer()
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) {
      throw new Error('Authentication required')
    }
    
    // Get user profile for role checking
    if (allowedRoles && allowedRoles.length > 0) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      
      if (!profile || !allowedRoles.includes((profile as any).role)) {
        throw new Error('Insufficient permissions')
      }
    }
    
    return { user, supabase }
  } catch (error) {
    if (error instanceof Error && error.message === 'Authentication required') {
      throw createErrorResponse(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        undefined,
        401
      )
    }
    
    if (error instanceof Error && error.message === 'Insufficient permissions') {
      throw createErrorResponse(
        'AUTHORIZATION_FAILED',
        'Insufficient permissions',
        undefined,
        403
      )
    }
    
    throw error
  }
}

// Validation helper
export function validateRequestData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): T {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw error
    }
    throw new Error('Validation failed')
  }
}

// API route validation helper
export async function validateRequest<T>(
  body: unknown,
  schema: z.ZodSchema<T>
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  try {
    const data = schema.parse(body)
    return { data, error: null }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        data: null,
        error: createErrorResponse(
          'VALIDATION_ERROR',
          'Validation failed',
          error.errors
        )
      }
    }
    
    return {
      data: null,
      error: createErrorResponse(
        'BAD_REQUEST',
        'Invalid request data'
      )
    }
  }
}

// Pagination helper
export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')))
  const offset = (page - 1) * limit
  
  return { page, limit, offset }
}

// Search/filter helper
export function parseFilters(searchParams: URLSearchParams) {
  const filters: Record<string, any> = {}
  
  // Common filters
  const search = searchParams.get('search')
  if (search) filters.search = search
  
  const status = searchParams.get('status')
  if (status) filters.status = status
  
  const category = searchParams.get('category')
  if (category) filters.category = category
  
  const difficulty = searchParams.get('difficulty')
  if (difficulty) filters.difficulty = difficulty
  
  const examId = searchParams.get('examId')
  if (examId) filters.examId = examId
  
  const subjectId = searchParams.get('subjectId')
  if (subjectId) filters.subjectId = subjectId
  
  const topicId = searchParams.get('topicId')
  if (topicId) filters.topicId = topicId
  
  return filters
}

// Sorting helper
export function parseSorting(searchParams: URLSearchParams) {
  const sortBy = searchParams.get('sortBy') || 'created_at'
  const sortOrder = searchParams.get('sortOrder') === 'desc' ? 'desc' : 'asc'
  
  return { sortBy, sortOrder, ascending: sortOrder === 'asc' }
}

// Rate limiting helper (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(
  identifier: string,
  maxRequests = 100,
  windowMs = 15 * 60 * 1000 // 15 minutes
): boolean {
  const now = Date.now()
  
  // Clean up old entries
  for (const [key, data] of rateLimitMap.entries()) {
    if (data.resetTime < now) {
      rateLimitMap.delete(key)
    }
  }
  
  const current = rateLimitMap.get(identifier)
  
  if (!current) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }
  
  if (current.resetTime < now) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }
  
  if (current.count >= maxRequests) {
    return false
  }
  
  current.count++
  return true
}

// Request body parser
export async function parseRequestBody<T>(req: NextRequest): Promise<T> {
  try {
    const body = await req.json()
    return body as T
  } catch (error) {
    throw new Error('Invalid JSON in request body')
  }
}

// Common validation schemas
export const commonSchemas = {
  id: z.string().uuid('Invalid ID format'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  pagination: z.object({
    page: z.number().int().positive().default(1),
    limit: z.number().int().positive().max(100).default(20),
  }),
  sorting: z.object({
    sortBy: z.string().default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
}

// Database error handler
export function handleDatabaseError(error: any): never {
  console.error('Database Error:', error)
  
  if (error?.code === 'PGRST116') {
    throw createErrorResponse(
      'RESOURCE_NOT_FOUND',
      'Resource not found',
      undefined,
      404
    )
  }
  
  if (error?.code === '23505') {
    throw createErrorResponse(
      'RESOURCE_CONFLICT',
      'Resource already exists',
      undefined,
      409
    )
  }
  
  throw createErrorResponse(
    'INTERNAL_SERVER_ERROR',
    'Database operation failed'
  )
}

// Logging helper
export function logApiRequest(
  req: NextRequest,
  method: string,
  endpoint: string,
  userId?: string
) {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[API] ${method} ${endpoint}`, {
      userId,
      userAgent: req.headers.get('user-agent'),
      timestamp: new Date().toISOString(),
    })
  }
}