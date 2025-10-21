import { useState, useEffect, useContext, createContext, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

// Types
export interface AuthUser extends User {
  profile?: any
  preferences?: any
}

export interface AuthState {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  initialized: boolean
}

export interface AuthActions {
  signIn: (email: string, password: string) => Promise<{ user: AuthUser | null; error: Error | null }>
  signUp: (email: string, password: string, metadata: any) => Promise<{ user: AuthUser | null; error: Error | null }>
  signInWithProvider: (provider: 'google' | 'github') => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: Error | null }>
  updatePassword: (password: string) => Promise<{ error: Error | null }>
  updateProfile: (updates: any) => Promise<{ error: Error | null }>
  refreshUser: () => Promise<void>
}

export interface AuthContextType extends AuthState, AuthActions {}

// Context creation
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    initialized: false,
  })

  const supabase = createSupabaseClient()
  const router = useRouter()

  // Fetch user profile and preferences
  const fetchUserData = async (user: User): Promise<AuthUser> => {
    try {
      const [profileResponse, preferencesResponse] = await Promise.all([
        supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single(),
        supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single()
      ])

      const profile = profileResponse.data
      const preferences = preferencesResponse.data

      return {
        ...user,
        profile: profile || undefined,
        preferences: preferences || undefined,
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      return { ...user }
    }
  }

  // Create user profile after signup
  const createUserProfile = async (user: User, metadata: any) => {
    try {
      await (supabase as any)
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email!,
          full_name: metadata.full_name,
          role: metadata.role || 'student',
          bio: metadata.bio,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })

      // Create user preferences
      await (supabase as any)
        .from('user_preferences')
        .insert({
          user_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
    } catch (error) {
      console.error('Error creating user profile:', error)
    }
  }

  // Auth actions
  const signIn = async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, loading: true }))
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) throw error
      if (!data.user) throw new Error('No user returned')

      const authUser = await fetchUserData(data.user)
      
      setState(prev => ({
        ...prev,
        user: authUser,
        session: data.session,
        loading: false,
      }))

      return { user: authUser, error: null }
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }))
      return { user: null, error: error as Error }
    }
  }

  const signUp = async (email: string, password: string, metadata: any) => {
    try {
      setState(prev => ({ ...prev, loading: true }))
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })
      
      if (error) throw error
      if (!data.user) throw new Error('No user returned')

      // Create profile and preferences
      await createUserProfile(data.user, metadata)
      
      const authUser = await fetchUserData(data.user)
      
      setState(prev => ({
        ...prev,
        user: authUser,
        session: data.session,
        loading: false,
      }))

      return { user: authUser, error: null }
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }))
      return { user: null, error: error as Error }
    }
  }

  const signInWithProvider = async (provider: 'google' | 'github') => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })
      
      if (error) throw error
    } catch (error) {
      console.error('Error signing in with provider:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }))
      
      await supabase.auth.signOut()
      
      setState({
        user: null,
        session: null,
        loading: false,
        initialized: true,
      })
      
      router.push('/auth/signin')
    } catch (error) {
      console.error('Error signing out:', error)
      setState(prev => ({ ...prev, loading: false }))
    }
  }

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password/confirm`
      })
      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error: error as Error }
    }
  }

  const updatePassword = async (password: string) => {
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error: error as Error }
    }
  }

  const updateProfile = async (updates: any) => {
    try {
      if (!state.user) throw new Error('No user logged in')

      const { error } = await (supabase as any)
        .from('user_profiles')
        .update(updates)
        .eq('id', state.user.id)

      if (error) throw error

      // Refresh user data
      await refreshUser()
      
      return { error: null }
    } catch (error) {
      return { error: error as Error }
    }
  }

  const refreshUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const authUser = await fetchUserData(user)
        setState(prev => ({ ...prev, user: authUser }))
      }
    } catch (error) {
      console.error('Error refreshing user:', error)
    }
  }

  // Initialize auth state
  useEffect(() => {
    let mounted = true

    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session?.user && mounted) {
          const authUser = await fetchUserData(session.user)
          setState({
            user: authUser,
            session,
            loading: false,
            initialized: true,
          })
        } else if (mounted) {
          setState({
            user: null,
            session: null,
            loading: false,
            initialized: true,
          })
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        if (mounted) {
          setState({
            user: null,
            session: null,
            loading: false,
            initialized: true,
          })
        }
      }
    }

    initializeAuth()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return

      if (session?.user) {
        const authUser = await fetchUserData(session.user)
        setState({
          user: authUser,
          session,
          loading: false,
          initialized: true,
        })
      } else {
        setState({
          user: null,
          session: null,
          loading: false,
          initialized: true,
        })
      }

      // Handle specific events
      if (event === 'SIGNED_OUT') {
        router.push('/auth/signin')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router, supabase.auth])

  const value: AuthContextType = {
    ...state,
    signIn,
    signUp,
    signInWithProvider,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext)
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

// Helper hooks for specific use cases
export function useUser() {
  const { user } = useAuth()
  return user
}

export function useProfile() {
  const { user } = useAuth()
  return user?.profile || null
}

export function useUserPreferences() {
  const { user } = useAuth()
  return user?.preferences || null
}

export function useIsAuthenticated() {
  const { user, initialized } = useAuth()
  return { isAuthenticated: !!user, initialized }
}

export function useRequireAuth() {
  const { user, loading, initialized } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (initialized && !loading && !user) {
      router.push('/auth/signin')
    }
  }, [user, loading, initialized, router])

  return { user, loading: loading || !initialized }
}

export function useRequireRole(allowedRoles: string[]) {
  const { user, loading, initialized } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (initialized && !loading) {
      if (!user) {
        router.push('/auth/signin')
      } else if (user.profile && !allowedRoles.includes(user.profile.role)) {
        router.push('/unauthorized')
      }
    }
  }, [user, loading, initialized, allowedRoles, router])

  return {
    user,
    loading: loading || !initialized,
    hasPermission: user?.profile ? allowedRoles.includes(user.profile.role) : false,
  }
}