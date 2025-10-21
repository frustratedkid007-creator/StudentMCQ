import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

// Environment variables validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Client-side Supabase client for use in client components
export const createSupabaseClient = () => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

// Server-side Supabase client for use in API routes
export const createSupabaseServer = () => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey)
}

// Admin client for server-side operations (requires service role key)
export const createAdminClient = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!serviceRoleKey) {
    throw new Error('Missing Supabase service role key')
  }
  
  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Default client for basic operations
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// Storage helpers
export const getPublicUrl = (bucket: string, path: string): string => {
  const { data } = (supabase as any).storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

export const uploadFile = async (
  bucket: string,
  path: string,
  file: File,
  options?: { upsert?: boolean; contentType?: string }
) => {
  const { data, error } = await (supabase as any).storage
    .from(bucket)
    .upload(path, file, {
      upsert: options?.upsert ?? false,
      contentType: options?.contentType ?? file.type,
    })
  
  if (error) throw error
  return data
}

export const deleteFile = async (bucket: string, paths: string[]) => {
  const { data, error } = await (supabase as any).storage.from(bucket).remove(paths)
  if (error) throw error
  return data
}

// Real-time subscription helpers
export const subscribeToTable = (
  table: string,
  callback: (payload: any) => void,
  filter?: string
) => {
  let subscription = (supabase as any)
    .channel(`public:${table}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
        filter,
      },
      callback
    )
    .subscribe()

  return () => {
    subscription.unsubscribe()
  }
}

// Database type helpers
export type Tables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Row']

export type InsertTables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Insert']

export type UpdateTables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Update']

// Common database operations
export const dbHelpers = {
  // Generic CRUD operations
  async create<T extends keyof Database['public']['Tables']>(
    table: T,
    data: InsertTables<T>
  ) {
    const { data: result, error } = await (supabase as any)
      .from(table)
      .insert(data)
      .select()
      .single()
    
    if (error) throw error
    return result as Tables<T>
  },

  async findById<T extends keyof Database['public']['Tables']>(
    table: T,
    id: string
  ) {
    const { data, error } = await (supabase as any)
      .from(table)
      .select()
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data as Tables<T>
  },

  async update<T extends keyof Database['public']['Tables']>(
    table: T,
    id: string,
    data: UpdateTables<T>
  ) {
    const { data: result, error } = await (supabase as any)
      .from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return result as Tables<T>
  },

  async delete<T extends keyof Database['public']['Tables']>(
    table: T,
    id: string
  ) {
    const { error } = await (supabase as any)
      .from(table)
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  },

  async findMany<T extends keyof Database['public']['Tables']>(
    table: T,
    options?: {
      select?: string
      filter?: Record<string, any>
      orderBy?: string
      ascending?: boolean
      limit?: number
      offset?: number
    }
  ) {
    let query = (supabase as any).from(table).select(options?.select ?? '*')
    
    if (options?.filter) {
      Object.entries(options.filter).forEach(([key, value]) => {
        query = query.eq(key, value)
      })
    }
    
    if (options?.orderBy) {
      query = query.order(options.orderBy, { ascending: options.ascending ?? true })
    }
    
    if (options?.limit) {
      query = query.limit(options.limit)
    }
    
    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options?.limit ?? 10) - 1)
    }
    
    const { data, error } = await query
    
    if (error) throw error
    return data as Tables<T>[]
  },
}

// Authentication helpers
export const authHelpers = {
  async getCurrentUser() {
    const { data: { user }, error } = await (supabase as any).auth.getUser()
    if (error) throw error
    return user
  },

  async getCurrentSession() {
    const { data: { session }, error } = await (supabase as any).auth.getSession()
    if (error) throw error
    return session
  },

  async signOut() {
    const { error } = await (supabase as any).auth.signOut()
    if (error) throw error
  },

  async signInWithEmail(email: string, password: string) {
    const { data, error } = await (supabase as any).auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  },

  async signUpWithEmail(email: string, password: string, metadata?: Record<string, any>) {
    const { data, error } = await (supabase as any).auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    })
    if (error) throw error
    return data
  },

  async resetPassword(email: string) {
    const { error } = await (supabase as any).auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    })
    if (error) throw error
  },

  async updatePassword(password: string) {
    const { error } = await (supabase as any).auth.updateUser({ password })
    if (error) throw error
  },

  async updateProfile(updates: Record<string, any>) {
    const { error } = await (supabase as any).auth.updateUser({
      data: updates,
    })
    if (error) throw error
  },
}