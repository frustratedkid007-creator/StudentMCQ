import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase'
import { z } from 'zod'

// Validation schemas
const createExamSchema = z.object({
  name: z.string().min(1, 'Exam name is required'),
  slug: z.string().min(1, 'Exam slug is required'),
  description: z.string().optional(),
  category: z.enum(['ssc', 'banking', 'upsc', 'railway', 'state', 'engineering', 'other']),
  full_name: z.string().optional(),
  conducting_body: z.string().optional(),
  official_website: z.string().url().optional(),
  exam_pattern_info: z.record(z.any()).optional(),
  eligibility_criteria: z.record(z.any()).optional(),
  featured: z.boolean().default(false),
  display_order: z.number().int().default(0),
})


// GET /api/exams - List all exams with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServer()
    const { searchParams } = new URL(request.url)
    
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    
    let query = supabase
      .from('exams')
      .select('*', { count: 'exact' })
      .eq('is_active', true)
    
    // Apply filters
    const category = searchParams.get('category')
    if (category) {
      query = query.eq('category', category)
    }
    
    const search = searchParams.get('search')
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }
    
    // Apply pagination
    query = query.range(offset, offset + limit - 1)
    
    const { data, error, count } = await query
    
    if (error) {
      console.error('Error fetching exams:', error)
      return NextResponse.json(
        { error: 'Failed to fetch exams' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      exams: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      }
    })
    
  } catch (error) {
    console.error('Error in GET /api/exams:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/exams - Create a new exam (admin only)
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServer()
    const body = await request.json()
    
    const examData = createExamSchema.parse(body)
    
    // Check if slug already exists
    const { data: existingExam } = await supabase
      .from('exams')
      .select('id')
      .eq('slug', examData.slug)
      .single()
    
    if (existingExam) {
      return NextResponse.json(
        { error: 'An exam with this slug already exists' },
        { status: 409 }
      )
    }
    
    // Create the exam
    const { data, error } = await (supabase as any)
      .from('exams')
      .insert({
        ...examData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()
    
    if (error) {
      console.error('Error creating exam:', error)
      return NextResponse.json(
        { error: 'Failed to create exam' },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { message: 'Exam created successfully', exam: data },
      { status: 201 }
    )
    
  } catch (error) {
    console.error('Error in POST /api/exams:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
