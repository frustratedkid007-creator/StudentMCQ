import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { withAuth, handleApiError, validateRequest } from '@/lib/api-utils'
import { z } from 'zod'

// Validation schemas
const getAttemptsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  exam_id: z.string().uuid().optional(),
  status: z.enum(['in_progress', 'completed', 'submitted']).optional(),
  sortBy: z.enum(['created_at', 'score', 'started_at', 'finished_at']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const createAttemptSchema = z.object({
  exam_id: z.string().uuid(),
  time_limit_minutes: z.number().positive().optional(),
  custom_questions: z.array(z.string().uuid()).optional(),
})


// GET /api/attempts - Get user's attempts
export async function GET(request: NextRequest) {
  return withAuth(request, async (user) => {
    try {
      const supabase = createSupabaseServer()
      const { searchParams } = new URL(request.url)
      
      const query = getAttemptsQuerySchema.parse({
        page: searchParams.get('page') || '1',
        limit: searchParams.get('limit') || '10',
        exam_id: searchParams.get('exam_id') || undefined,
        status: searchParams.get('status') || undefined,
        sortBy: searchParams.get('sortBy') || 'created_at',
        sortOrder: searchParams.get('sortOrder') || 'desc',
      })

      let dbQuery = supabase
        .from('attempts')
        .select(`
          *,
          exam:exams!inner(id, name, category, time_limit_minutes),
          attempt_answers(
            question_id,
            selected_choice_id,
            is_correct,
            marks_awarded,
            question:questions(statement, marks, negative_mark)
          )
        `, { count: 'exact' })
        .eq('user_id', user.id)

      // Apply filters
      if (query.exam_id) {
        dbQuery = dbQuery.eq('exam_id', query.exam_id)
      }

      if (query.status) {
        dbQuery = dbQuery.eq('status', query.status)
      }

      // Apply sorting
      dbQuery = dbQuery.order(query.sortBy, { ascending: query.sortOrder === 'asc' })

      // Apply pagination
      const from = (query.page - 1) * query.limit
      const to = from + query.limit - 1
      dbQuery = dbQuery.range(from, to)

      const { data: attempts, error, count } = await dbQuery

      if (error) {
        console.error('Error fetching attempts:', error)
        return NextResponse.json(
          { error: 'Failed to fetch attempts' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        attempts: attempts || [],
        pagination: {
          page: query.page,
          limit: query.limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / query.limit),
        }
      })

    } catch (error) {
      return handleApiError(error, 'Failed to fetch attempts')
    }
  })
}

// POST /api/attempts - Start new attempt
export async function POST(request: NextRequest) {
  return withAuth(request, async (user) => {
    try {
      const body = await request.json()
      const validation = await validateRequest(body, createAttemptSchema)

      if (validation.error) {
        return validation.error
      }

      const supabase = createSupabaseServer()
      const { exam_id, time_limit_minutes, custom_questions } = validation.data

      // Check if exam exists and is active
      const { data: exam, error: examError } = await supabase
        .from('exams')
        .select('*')
        .eq('id', exam_id)
        .eq('is_active', true)
        .single()

      if (examError || !exam) {
        return NextResponse.json(
          { error: 'Exam not found or inactive' },
          { status: 404 }
        )
      }

      // Check for existing in-progress attempts
      const { data: existingAttempt, error: existingError } = await supabase
        .from('attempts')
        .select('*')
        .eq('user_id', user.id)
        .eq('exam_id', exam_id)
        .eq('status', 'in_progress')
        .single()

      if (existingAttempt && !existingError) {
        return NextResponse.json({
          message: 'Continuing existing attempt',
          attempt: existingAttempt
        })
      }

      // Get questions for the attempt
      let questionsQuery = supabase
        .from('questions')
        .select(`
          *,
          choices(*)
        `)
        .eq('exam_id', exam_id)
        .eq('status', 'published')

      if (custom_questions && custom_questions.length > 0) {
        questionsQuery = questionsQuery.in('id', custom_questions)
      }

      const { data: questions, error: questionsError } = await questionsQuery

      if (questionsError || !questions || questions.length === 0) {
        return NextResponse.json(
          { error: 'No questions available for this exam' },
          { status: 400 }
        )
      }

      // Shuffle questions and choices
      const shuffledQuestions = questions
        .sort(() => Math.random() - 0.5)
        .map((question: any) => ({
          ...question,
          choices: question.choices.sort(() => Math.random() - 0.5)
        }))

      // Calculate time limit
      const finalTimeLimit = time_limit_minutes || (exam as any).time_limit_minutes || 60
      const startedAt = new Date()
      const expiresAt = new Date(startedAt.getTime() + finalTimeLimit * 60 * 1000)

      // Create attempt
      const { data: attempt, error: attemptError } = await (supabase as any)
        .from('attempts')
        .insert({
          user_id: user.id,
          exam_id: exam_id,
          status: 'in_progress',
          started_at: startedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          time_limit_minutes: finalTimeLimit,
          total_questions: shuffledQuestions.length,
          questions_data: shuffledQuestions,
          created_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (attemptError) {
        console.error('Error creating attempt:', attemptError)
        return NextResponse.json(
          { error: 'Failed to start attempt' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        message: 'Attempt started successfully',
        attempt: {
          ...attempt,
          exam: {
            id: (exam as any).id,
            name: (exam as any).name,
            category: (exam as any).category
          },
          questions: shuffledQuestions.map((q: any) => ({
            id: q.id,
            statement: q.statement,
            marks: q.marks,
            negative_mark: q.negative_mark,
            choices: q.choices.map((c: any) => ({
              id: c.id,
              text: c.text,
            }))
          }))
        }
      }, { status: 201 })

    } catch (error) {
      return handleApiError(error, 'Failed to start attempt')
    }
  })
}