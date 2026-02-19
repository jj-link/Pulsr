import { useState, useEffect } from 'react'
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth'
import { useAuth } from '@/features/core/firebase/FirebaseProvider'

interface UseAnonymousAuthReturn {
  user: User | null
  isLoading: boolean
  error: string | null
  isAuthenticated: boolean
}

/**
 * Hook to automatically sign in users anonymously
 * This provides a seamless experience without requiring a login page
 */
export function useAnonymousAuth(): UseAnonymousAuthReturn {
  const auth = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser)
        setIsLoading(false)
      } else {
        // No user signed in, sign in anonymously
        signInAnonymously(auth)
          .then((credential) => {
            setUser(credential.user)
            setIsLoading(false)
          })
          .catch((err) => {
            console.error('Anonymous auth failed:', err)
            setError('Failed to initialize authentication')
            setIsLoading(false)
          })
      }
    })

    return () => unsubscribe()
  }, [auth])

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
  }
}
