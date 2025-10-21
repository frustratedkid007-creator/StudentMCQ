import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { withAuth, withRoleCheck, handleApiError, validateRequest } from '@/lib/api-utils'
import { z } from 'zod'

const updateUserSchema = z.object({
  full_name: z.string().min(1).optional(),
  role: z.enum(['student', 'admin', 'moderator']).optional(),
  is_active: z.boolean().optional(),
  bio: z.string().nullable().optional(),
})

// GET /api/admin/users/[id] - Get specific user details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin', 'moderator'], async () => {
      try {
        const supabase = createSupabaseServer()
        const userId = params.id

        const { data: userProfile, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (error || !userProfile) {
          return NextResponse.json(
            { error: 'User not found' },
            { status: 404 }
          )
        }

        // Get user statistics
        const [attemptsCount, avgScore] = await Promise.all([
          supabase
            .from('attempts')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId),
          supabase
            .from('attempts')
            .select('score')
            .eq('user_id', userId)
            .eq('status', 'completed')
        ])

        const totalAttempts = attemptsCount.count || 0
        const averageScore = avgScore.data && avgScore.data.length > 0
          ? avgScore.data.reduce((sum: number, attempt: any) => sum + (attempt.score || 0), 0) / avgScore.data.length
          : 0

        return NextResponse.json({
          user: {
            ...userProfile as any,
            stats: {
              total_attempts: totalAttempts,
              average_score: Math.round(averageScore * 100) / 100,
            }
          }
        })

      } catch (error) {
        return handleApiError(error, 'Failed to fetch user details')
      }
    })
  })
}

// PATCH /api/admin/users/[id] - Update user details
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin'], async () => {
      try {
        const body = await request.json()
        const validation = await validateRequest(body, updateUserSchema)

        if (validation.error) {
          return validation.error
        }

        const supabase = createSupabaseServer()
        const userId = params.id

        // Check if user exists
        const { data: existingUser, error: fetchError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (fetchError || !existingUser) {
          return NextResponse.json(
            { error: 'User not found' },
            { status: 404 }
          )
        }

        // Update user profile
        const { data: updatedUser, error: updateError } = await (supabase as any)
          .from('user_profiles')
          .update({
            ...validation.data,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
          .select()
          .single()

        if (updateError) {
          console.error('Error updating user:', updateError)
          return NextResponse.json(
            { error: 'Failed to update user' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'User updated successfully',
          user: updatedUser
        })

      } catch (error) {
        return handleApiError(error, 'Failed to update user')
      }
    })
  })
}

// DELETE /api/admin/users/[id] - Deactivate user (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin'], async () => {
      try {
        const supabase = createSupabaseServer()
        const userId = params.id

        // Prevent self-deletion
        if (userId === user.id) {
          return NextResponse.json(
            { error: 'Cannot deactivate your own account' },
            { status: 400 }
          )
        }

        // Check if user exists
        const { data: existingUser, error: fetchError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (fetchError || !existingUser) {
          return NextResponse.json(
            { error: 'User not found' },
            { status: 404 }
          )
        }

        // Soft delete by setting is_active to false
        const { data: deactivatedUser, error: updateError } = await (supabase as any)
          .from('user_profiles')
          .update({
            is_active: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
          .select()
          .single()

        if (updateError) {
          console.error('Error deactivating user:', updateError)
          return NextResponse.json(
            { error: 'Failed to deactivate user' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'User deactivated successfully',
          user: deactivatedUser
        })

      } catch (error) {
        return handleApiError(error, 'Failed to deactivate user')
      }
    })
  })
}