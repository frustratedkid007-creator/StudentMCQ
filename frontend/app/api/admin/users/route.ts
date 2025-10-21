import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { withAuth, withRoleCheck, handleApiError, validateRequest } from '@/lib/api-utils'
import { z } from 'zod'

// Validation schemas
const getUsersQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  search: z.string().optional(),
  role: z.enum(['student', 'admin', 'moderator']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  sortBy: z.enum(['created_at', 'full_name', 'email']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})


// GET /api/admin/users - List users with pagination and filtering
export async function GET(request: NextRequest) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin', 'moderator'], async () => {
      try {
        const supabase = createSupabaseServer()
        const { searchParams } = new URL(request.url)
        
        const query = getUsersQuerySchema.parse({
          page: searchParams.get('page') || '1',
          limit: searchParams.get('limit') || '10',
          search: searchParams.get('search') || undefined,
          role: searchParams.get('role') || undefined,
          status: searchParams.get('status') || undefined,
          sortBy: searchParams.get('sortBy') || 'created_at',
          sortOrder: searchParams.get('sortOrder') || 'desc',
        })

        let dbQuery = supabase
          .from('user_profiles')
          .select('*', { count: 'exact' })

        // Apply filters
        if (query.search) {
          dbQuery = dbQuery.or(`full_name.ilike.%${query.search}%,email.ilike.%${query.search}%`)
        }

        if (query.role) {
          dbQuery = dbQuery.eq('role', query.role)
        }

        if (query.status) {
          const isActive = query.status === 'active'
          dbQuery = dbQuery.eq('is_active', isActive)
        }

        // Apply sorting
        dbQuery = dbQuery.order(query.sortBy, { ascending: query.sortOrder === 'asc' })

        // Apply pagination
        const from = (query.page - 1) * query.limit
        const to = from + query.limit - 1
        dbQuery = dbQuery.range(from, to)

        const { data: users, error, count } = await dbQuery

        if (error) {
          console.error('Error fetching users:', error)
          return NextResponse.json(
            { error: 'Failed to fetch users' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          users: users || [],
          pagination: {
            page: query.page,
            limit: query.limit,
            total: count || 0,
            totalPages: Math.ceil((count || 0) / query.limit),
          }
        })

      } catch (error) {
        return handleApiError(error, 'Failed to fetch users')
      }
    })
  })
}

// POST /api/admin/users - Create new user (admin only)
export async function POST(request: NextRequest) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin'], async () => {
      try {
        const body = await request.json()
        const validation = await validateRequest(body, z.object({
          email: z.string().email(),
          password: z.string().min(8),
          full_name: z.string().min(1),
          role: z.enum(['student', 'admin', 'moderator']).default('student'),
        }))

        if (validation.error) {
          return validation.error
        }

        const supabase = createSupabaseServer()
        
        // Create user in Supabase Auth
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
          email: validation.data.email,
          password: validation.data.password,
          email_confirm: true,
        })

        if (authError) {
          console.error('Error creating auth user:', authError)
          return NextResponse.json(
            { error: 'Failed to create user account' },
            { status: 500 }
          )
        }

        // Create user profile
        const { data: profile, error: profileError } = await (supabase as any)
          .from('user_profiles')
          .insert({
            id: authUser.user.id,
            email: validation.data.email,
            full_name: validation.data.full_name,
            role: validation.data.role,
            is_active: true,
            created_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (profileError) {
          console.error('Error creating user profile:', profileError)
          // Cleanup: delete auth user if profile creation failed
          await supabase.auth.admin.deleteUser(authUser.user.id)
          return NextResponse.json(
            { error: 'Failed to create user profile' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'User created successfully',
          user: profile
        }, { status: 201 })

      } catch (error) {
        return handleApiError(error, 'Failed to create user')
      }
    })
  })
}