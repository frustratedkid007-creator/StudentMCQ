import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { withAuth, withRoleCheck, handleApiError, validateRequest } from '@/lib/api-utils'
import { z } from 'zod'

// Validation schemas
const getQuestionsQuerySchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('10'),
  exam_id: z.string().uuid().optional(),
  subject_id: z.string().uuid().optional(),
  topic_id: z.string().uuid().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  status: z.enum(['draft', 'reviewed', 'published', 'rejected', 'archived']).optional(),
  search: z.string().optional(),
  sortBy: z.enum(['created_at', 'difficulty', 'marks']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const createQuestionSchema = z.object({
  exam_id: z.string().uuid(),
  subject_id: z.string().uuid().optional(),
  topic_id: z.string().uuid().optional(),
  statement: z.string().min(1),
  statement_md: z.string().optional(),
  image_path: z.string().optional(),
  marks: z.number().positive().default(1),
  negative_mark: z.number().min(0).default(0),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  tags: z.array(z.string()).optional(),
  explanation: z.string().optional(),
  choices: z.array(z.object({
    text: z.string().min(1),
    is_correct: z.boolean(),
    ordering: z.number().optional(),
  })).min(2).max(6),
})

// GET /api/questions - List questions with filtering
export async function GET(request: NextRequest) {
  return withAuth(request, async (user) => {
    try {
      const supabase = createSupabaseServer()
      const { searchParams } = new URL(request.url)
      
      const query = getQuestionsQuerySchema.parse({
        page: searchParams.get('page') || '1',
        limit: searchParams.get('limit') || '10',
        exam_id: searchParams.get('exam_id') || undefined,
        subject_id: searchParams.get('subject_id') || undefined,
        topic_id: searchParams.get('topic_id') || undefined,
        difficulty: searchParams.get('difficulty') || undefined,
        status: searchParams.get('status') || undefined,
        search: searchParams.get('search') || undefined,
        sortBy: searchParams.get('sortBy') || 'created_at',
        sortOrder: searchParams.get('sortOrder') || 'desc',
      })

      let dbQuery = supabase
        .from('questions')
        .select(`
          *,
          exam:exams!inner(id, name, category),
          subject:subjects(id, name),
          topic:topics(id, name),
          choices!left(*)
        `, { count: 'exact' })

      // Apply role-based filtering
      if (user.role === 'student') {
        dbQuery = dbQuery.eq('status', 'published')
      }

      // Apply filters
      if (query.exam_id) {
        dbQuery = dbQuery.eq('exam_id', query.exam_id)
      }

      if (query.subject_id) {
        dbQuery = dbQuery.eq('subject_id', query.subject_id)
      }

      if (query.topic_id) {
        dbQuery = dbQuery.eq('topic_id', query.topic_id)
      }

      if (query.difficulty) {
        dbQuery = dbQuery.eq('difficulty', query.difficulty)
      }

      if (query.status && user.role !== 'student') {
        dbQuery = dbQuery.eq('status', query.status)
      }

      if (query.search) {
        dbQuery = dbQuery.textSearch('statement', query.search)
      }

      // Apply sorting
      dbQuery = dbQuery.order(query.sortBy, { ascending: query.sortOrder === 'asc' })

      // Apply pagination
      const from = (query.page - 1) * query.limit
      const to = from + query.limit - 1
      dbQuery = dbQuery.range(from, to)

      const { data: questions, error, count } = await dbQuery

      if (error) {
        console.error('Error fetching questions:', error)
        return NextResponse.json(
          { error: 'Failed to fetch questions' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        questions: questions || [],
        pagination: {
          page: query.page,
          limit: query.limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / query.limit),
        }
      })

    } catch (error) {
      return handleApiError(error, 'Failed to fetch questions')
    }
  })
}

// POST /api/questions - Create new question
export async function POST(request: NextRequest) {
  return withAuth(request, async (user) => {
    return withRoleCheck(user, ['admin', 'moderator'], async () => {
      try {
        const body = await request.json()
        const validation = await validateRequest(body, createQuestionSchema)

        if (validation.error) {
          return validation.error
        }

        const supabase = createSupabaseServer()
        const { choices, ...questionData } = validation.data

        // Validate that exactly one choice is correct
        const correctChoices = choices.filter(choice => choice.is_correct)
        if (correctChoices.length !== 1) {
          return NextResponse.json(
            { error: 'Exactly one choice must be marked as correct' },
            { status: 400 }
          )
        }

        // Start a transaction to create question and choices
        const { data: question, error: questionError } = await (supabase as any)
          .from('questions')
          .insert({
            ...questionData,
            status: user.role === 'admin' ? 'published' : 'draft',
            created_by: user.id,
            updated_by: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (questionError) {
          console.error('Error creating question:', questionError)
          return NextResponse.json(
            { error: 'Failed to create question' },
            { status: 500 }
          )
        }

        // Create choices
        const choicesWithQuestionId = choices.map((choice, index) => ({
          ...choice,
          question_id: question.id,
          ordering: choice.ordering || index + 1,
        }))

        const { data: createdChoices, error: choicesError } = await (supabase as any)
          .from('choices')
          .insert(choicesWithQuestionId)
          .select()

        if (choicesError) {
          console.error('Error creating choices:', choicesError)
          // Cleanup: delete the question if choices creation failed
          await supabase.from('questions').delete().eq('id', question.id)
          return NextResponse.json(
            { error: 'Failed to create question choices' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'Question created successfully',
          question: {
            ...question,
            choices: createdChoices
          }
        }, { status: 201 })

      } catch (error) {
        return handleApiError(error, 'Failed to create question')
      }
    })
  })
}