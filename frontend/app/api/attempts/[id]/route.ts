import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { withAuth, handleApiError, validateRequest } from '@/lib/api-utils'
import { z } from 'zod'

const submitAnswerSchema = z.object({
  question_id: z.string().uuid(),
  selected_choice_id: z.string().uuid(),
})

const submitAttemptSchema = z.object({
  answers: z.array(submitAnswerSchema),
  force_submit: z.boolean().default(false),
})

// GET /api/attempts/[id] - Get specific attempt details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (user) => {
    try {
      const supabase = createSupabaseServer()
      const attemptId = params.id

      const { data: attempt, error } = await supabase
        .from('attempts')
        .select(`
          *,
          exam:exams!inner(id, name, category, time_limit_minutes),
          attempt_answers(
            question_id,
            selected_choice_id,
            is_correct,
            marks_awarded,
            question:questions(
              id, statement, marks, negative_mark,
              choices(id, text, is_correct)
            )
          )
        `)
        .eq('id', attemptId)
        .eq('user_id', user.id)
        .single()

      if (error || !attempt) {
        return NextResponse.json(
          { error: 'Attempt not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({ attempt })

    } catch (error) {
      return handleApiError(error, 'Failed to fetch attempt details')
    }
  })
}

// PATCH /api/attempts/[id] - Submit answer or update attempt
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (user) => {
    try {
      const body = await request.json()
      const supabase = createSupabaseServer()
      const attemptId = params.id

      // Get the attempt first
      const { data: attempt, error: attemptError } = await supabase
        .from('attempts')
        .select('*')
        .eq('id', attemptId)
        .eq('user_id', user.id)
        .single()

      if (attemptError || !attempt) {
        return NextResponse.json(
          { error: 'Attempt not found' },
          { status: 404 }
        )
      }

      // Check if attempt is still in progress
      if ((attempt as any).status !== 'in_progress') {
        return NextResponse.json(
          { error: 'Attempt is already completed' },
          { status: 400 }
        )
      }

      // Check if attempt has expired
      const now = new Date()
      const expiresAt = new Date((attempt as any).expires_at)
      if (now > expiresAt && !body.force_submit) {
        return NextResponse.json(
          { error: 'Attempt has expired' },
          { status: 400 }
        )
      }

      // Handle single answer submission
      if (body.question_id && body.selected_choice_id) {
        const validation = await validateRequest(body, submitAnswerSchema)
        if (validation.error) {
          return validation.error
        }

        // Get the question and correct answer
        const { data: question, error: questionError } = await supabase
          .from('questions')
          .select(`
            *,
            choices(*)
          `)
          .eq('id', validation.data.question_id)
          .single()

        if (questionError || !question) {
          return NextResponse.json(
            { error: 'Question not found' },
            { status: 404 }
          )
        }

        const selectedChoice = (question as any).choices.find((c: any) => c.id === validation.data.selected_choice_id)
        if (!selectedChoice) {
          return NextResponse.json(
            { error: 'Invalid choice selected' },
            { status: 400 }
          )
        }

        const isCorrect = selectedChoice.is_correct
        const marksAwarded = isCorrect ? (question as any).marks : -(question as any).negative_mark

        // Upsert answer
        const { error: answerError } = await (supabase as any)
          .from('attempt_answers')
          .upsert({
            attempt_id: attemptId,
            question_id: validation.data.question_id,
            selected_choice_id: validation.data.selected_choice_id,
            is_correct: isCorrect,
            marks_awarded: marksAwarded,
            answered_at: new Date().toISOString(),
          })

        if (answerError) {
          console.error('Error saving answer:', answerError)
          return NextResponse.json(
            { error: 'Failed to save answer' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'Answer saved successfully',
          is_correct: isCorrect,
          marks_awarded: marksAwarded
        })
      }

      // Handle full attempt submission
      if (body.answers || body.force_submit) {
        const validation = await validateRequest(body, submitAttemptSchema)
        if (validation.error) {
          return validation.error
        }

        // Calculate final score
        let totalMarks = 0
        let correctAnswers = 0

        if (validation.data.answers && validation.data.answers.length > 0) {
          // Process all answers
          for (const answer of validation.data.answers) {
            const { data: question } = await supabase
              .from('questions')
              .select(`*, choices(*)`)
              .eq('id', answer.question_id)
              .single()

            if (question) {
              const selectedChoice = (question as any).choices.find((c: any) => c.id === answer.selected_choice_id)
              if (selectedChoice) {
                const isCorrect = selectedChoice.is_correct
                const marksAwarded = isCorrect ? (question as any).marks : -(question as any).negative_mark

                totalMarks += marksAwarded
                if (isCorrect) correctAnswers++

                // Save answer
                await (supabase as any)
                  .from('attempt_answers')
                  .upsert({
                    attempt_id: attemptId,
                    question_id: answer.question_id,
                    selected_choice_id: answer.selected_choice_id,
                    is_correct: isCorrect,
                    marks_awarded: marksAwarded,
                    answered_at: new Date().toISOString(),
                  })
              }
            }
          }
        } else {
          // Calculate score from existing answers
          const { data: existingAnswers } = await supabase
            .from('attempt_answers')
            .select('marks_awarded, is_correct')
            .eq('attempt_id', attemptId)

          if (existingAnswers) {
            totalMarks = (existingAnswers as any[]).reduce((sum: number, answer: any) => sum + (answer.marks_awarded || 0), 0)
            correctAnswers = (existingAnswers as any[]).filter((answer: any) => answer.is_correct).length
          }
        }

        // Update attempt with final score
        const { data: completedAttempt, error: updateError } = await (supabase as any)
          .from('attempts')
          .update({
            status: 'completed',
            finished_at: new Date().toISOString(),
            score: totalMarks,
            correct_answers: correctAnswers,
            total_answered: validation.data.answers ? validation.data.answers.length : 0,
            updated_at: new Date().toISOString(),
          })
          .eq('id', attemptId)
          .select()
          .single()

        if (updateError) {
          console.error('Error completing attempt:', updateError)
          return NextResponse.json(
            { error: 'Failed to complete attempt' },
            { status: 500 }
          )
        }

        return NextResponse.json({
          message: 'Attempt submitted successfully',
          attempt: completedAttempt,
          results: {
            total_marks: totalMarks,
            correct_answers: correctAnswers,
            total_questions: (attempt as any).total_questions,
            percentage: (attempt as any).total_questions > 0 ? (correctAnswers / (attempt as any).total_questions) * 100 : 0
          }
        })
      }

      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )

    } catch (error) {
      return handleApiError(error, 'Failed to update attempt')
    }
  })
}