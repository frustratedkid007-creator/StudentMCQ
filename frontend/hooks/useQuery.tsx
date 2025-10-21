import { useQuery, useMutation, useQueryClient, type UseQueryOptions } from '@tanstack/react-query'
import { createSupabaseClient } from '@/lib/supabase'

const supabase = createSupabaseClient()

// Query key factory
export const queryKeys = {
  // User-related queries
  user: (userId: string) => ['user', userId] as const,
  userProfile: (userId: string) => ['user', userId, 'profile'] as const,
  userPreferences: (userId: string) => ['user', userId, 'preferences'] as const,
  userAnalytics: (userId: string) => ['user', userId, 'analytics'] as const,
  userAttempts: (userId: string) => ['user', userId, 'attempts'] as const,
  userAchievements: (userId: string) => ['user', userId, 'achievements'] as const,

  // Exam-related queries
  exams: () => ['exams'] as const,
  exam: (examId: string) => ['exams', examId] as const,
  examSubjects: (examId: string) => ['exams', examId, 'subjects'] as const,
  examQuestions: (examId: string) => ['exams', examId, 'questions'] as const,
  
  // Subject-related queries
  subjects: () => ['subjects'] as const,
  subject: (subjectId: string) => ['subjects', subjectId] as const,
  subjectTopics: (subjectId: string) => ['subjects', subjectId, 'topics'] as const,
  subjectQuestions: (subjectId: string) => ['subjects', subjectId, 'questions'] as const,

  // Topic-related queries
  topics: () => ['topics'] as const,
  topic: (topicId: string) => ['topics', topicId] as const,
  topicQuestions: (topicId: string) => ['topics', topicId, 'questions'] as const,

  // Question-related queries
  questions: (filters?: Record<string, any>) => ['questions', filters] as const,
  question: (questionId: string) => ['questions', questionId] as const,
  questionChoices: (questionId: string) => ['questions', questionId, 'choices'] as const,

  // Attempt-related queries
  attempts: (filters?: Record<string, any>) => ['attempts', filters] as const,
  attempt: (attemptId: string) => ['attempts', attemptId] as const,
  attemptAnswers: (attemptId: string) => ['attempts', attemptId, 'answers'] as const,

  // Achievement-related queries
  achievements: () => ['achievements'] as const,
  achievement: (achievementId: string) => ['achievements', achievementId] as const,

  // Admin queries
  admin: {
    users: () => ['admin', 'users'] as const,
    contentReviews: () => ['admin', 'content-reviews'] as const,
    bulkOperations: () => ['admin', 'bulk-operations'] as const,
    auditLogs: () => ['admin', 'audit-logs'] as const,
    analytics: () => ['admin', 'analytics'] as const,
  },
}

// Generic query hooks
export function useSupabaseQuery<T = any>(
  key: readonly unknown[],
  queryFn: () => Promise<T>,
  options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: key,
    queryFn,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  })
}

// Exam queries
export function useExams() {
  return useSupabaseQuery(
    queryKeys.exams(),
    async () => {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .eq('is_active', true)
        .order('display_order')
      
      if (error) throw error
      return data
    }
  )
}

export function useExam(examId: string) {
  return useSupabaseQuery(
    queryKeys.exam(examId),
    async () => {
      const { data, error } = await supabase
        .from('exams')
        .select(`
          *,
          subjects:subjects(
            *,
            topics:topics(*)
          )
        `)
        .eq('id', examId)
        .single()
      
      if (error) throw error
      return data
    },
    { enabled: !!examId }
  )
}

export function useFeaturedExams() {
  return useSupabaseQuery(
    ['exams', 'featured'],
    async () => {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .eq('is_active', true)
        .eq('featured', true)
        .order('display_order')
        .limit(6)
      
      if (error) throw error
      return data
    }
  )
}

// Subject queries
export function useSubjects(examId?: string) {
  return useSupabaseQuery(
    examId ? queryKeys.examSubjects(examId) : queryKeys.subjects(),
    async () => {
      let query = supabase
        .from('subjects')
        .select('*')
        .eq('is_active', true)
        .order('display_order')
      
      if (examId) {
        query = query.eq('exam_id', examId)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    }
  )
}

// Question queries
export function useQuestions(filters: {
  examId?: string
  subjectId?: string
  topicId?: string
  limit?: number
  difficulty?: string
  status?: string
}) {
  return useSupabaseQuery(
    queryKeys.questions(filters),
    async () => {
      let query = supabase
        .from('questions')
        .select(`
          *,
          exam:exams(name),
          subject:subjects(name),
          topic:topics(name),
          choices:question_choices(*)
        `)
        .eq('is_active', true)
        .eq('status', filters.status || 'published')
        .order('created_at', { ascending: false })
      
      if (filters.examId) query = query.eq('exam_id', filters.examId)
      if (filters.subjectId) query = query.eq('subject_id', filters.subjectId)
      if (filters.topicId) query = query.eq('topic_id', filters.topicId)
      if (filters.difficulty) query = query.eq('difficulty', filters.difficulty)
      if (filters.limit) query = query.limit(filters.limit)
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    }
  )
}

export function useQuestion(questionId: string) {
  return useSupabaseQuery(
    queryKeys.question(questionId),
    async () => {
      const { data, error } = await supabase
        .from('questions')
        .select(`
          *,
          exam:exams(name),
          subject:subjects(name),
          topic:topics(name),
          choices:question_choices(*)
        `)
        .eq('id', questionId)
        .single()
      
      if (error) throw error
      return data
    },
    { enabled: !!questionId }
  )
}

// User attempt queries
export function useUserAttempts(userId: string, options?: { examId?: string; limit?: number }) {
  return useSupabaseQuery(
    [...queryKeys.userAttempts(userId), options],
    async () => {
      let query = supabase
        .from('attempts')
        .select(`
          *,
          exam:exams(name, slug),
          subject:subjects(name),
          topic:topics(name)
        `)
        .eq('user_id', userId)
        .order('started_at', { ascending: false })
      
      if (options?.examId) query = query.eq('exam_id', options.examId)
      if (options?.limit) query = query.limit(options.limit)
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    },
    { enabled: !!userId }
  )
}

export function useAttempt(attemptId: string) {
  return useSupabaseQuery(
    queryKeys.attempt(attemptId),
    async () => {
      const { data, error } = await supabase
        .from('attempts')
        .select(`
          *,
          exam:exams(*),
          subject:subjects(*),
          topic:topics(*),
          answers:attempt_answers(
            *,
            question:questions(
              *,
              choices:question_choices(*)
            )
          )
        `)
        .eq('id', attemptId)
        .single()
      
      if (error) throw error
      return data
    },
    { enabled: !!attemptId }
  )
}

// User analytics
export function useUserAnalytics(userId: string) {
  return useSupabaseQuery(
    queryKeys.userAnalytics(userId),
    async () => {
      const { data, error } = await supabase
        .from('user_analytics')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      
      if (error) throw error
      return data
    },
    { enabled: !!userId }
  )
}

// Achievement queries
export function useAchievements() {
  return useSupabaseQuery(
    queryKeys.achievements(),
    async () => {
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('is_active', true)
        .order('rarity', { ascending: false })
      
      if (error) throw error
      return data
    }
  )
}

export function useUserAchievements(userId: string) {
  return useSupabaseQuery(
    queryKeys.userAchievements(userId),
    async () => {
      const { data, error } = await supabase
        .from('user_achievements')
        .select(`
          *,
          achievement:achievements(*)
        `)
        .eq('user_id', userId)
        .order('earned_at', { ascending: false })
      
      if (error) throw error
      return data
    },
    { enabled: !!userId }
  )
}

// Mutation hooks
export function useCreateAttempt() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: any) => {
      const { data: result, error } = await supabase
        .from('attempts')
        .insert(data)
        .select()
        .single()
      
      if (error) throw error
      return result
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userAttempts(data.user_id) })
      queryClient.setQueryData(queryKeys.attempt(data.id), data)
    },
  })
}

export function useUpdateAttempt() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await (supabase as any)
        .from('attempts')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.attempt(data.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.userAttempts(data.user_id) })
    },
  })
}

export function useSubmitAnswer() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: any) => {
      const { data: result, error } = await supabase
        .from('attempt_answers')
        .upsert(data, {
          onConflict: 'attempt_id,question_id'
        })
        .select()
        .single()
      
      if (error) throw error
      return result
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.attemptAnswers(data.attempt_id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.attempt(data.attempt_id) })
    },
  })
}

// Optimistic update for real-time answer submission
export function useOptimisticAnswer() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: any) => {
      // Optimistically update the cache
      queryClient.setQueryData(
        queryKeys.attemptAnswers(data.attempt_id),
        (old: any[]) => {
          if (!old) return [data]
          const index = old.findIndex(
            (answer) => answer.question_id === data.question_id
          )
          if (index >= 0) {
            return old.map((answer, i) => i === index ? { ...answer, ...data } : answer)
          }
          return [...old, data]
        }
      )
      
      // Then submit to server
      const { data: result, error } = await supabase
        .from('attempt_answers')
        .upsert(data, {
          onConflict: 'attempt_id,question_id'
        })
        .select()
        .single()
      
      if (error) throw error
      return result
    },
    onError: (_, variables) => {
      // Revert optimistic update on error
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.attemptAnswers(variables.attempt_id) 
      })
    },
  })
}

// Admin mutation hooks
export function useUpdateQuestionStatus() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ 
      questionId, 
      status, 
      reviewNotes 
    }: { 
      questionId: string
      status: string
      reviewNotes?: string 
    }) => {
      const { data, error } = await (supabase as any)
        .from('questions')
        .update({ status: status as any })
        .eq('id', questionId)
        .select()
        .single()
      
      if (error) throw error
      
      // Also create content review record if notes provided
      if (reviewNotes) {
        await (supabase as any)
          .from('content_reviews')
          .insert({
            question_id: questionId,
            review_status: status,
            review_notes: reviewNotes,
          })
      }
      
      return data
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.question(data.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.questions() })
    },
  })
}