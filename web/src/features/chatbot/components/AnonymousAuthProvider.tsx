import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth'
import { useAuth } from '@/features/core/firebase/FirebaseProvider'

interface AnonymousAuthContextValue {
  user: User | null
  isLoading: boolean
  error: string | null
  isAuthenticated: boolean
}

const AnonymousAuthContext = createContext<AnonymousAuthContextValue | null>(null)

interface AnonymousAuthProviderProps {
  children: ReactNode
}

export function AnonymousAuthProvider({ children }: AnonymousAuthProviderProps) {
  const auth = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser)
        setIsLoading(false)
        console.log('Anonymous auth: User authenticated', currentUser.uid)
      } else {
        // No user signed in, sign in anonymously
        console.log('Anonymous auth: Signing in anonymously...')
        signInAnonymously(auth)
          .then((credential) => {
            setUser(credential.user)
            setIsLoading(false)
            console.log('Anonymous auth: Signed in successfully', credential.user.uid)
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

  const value: AnonymousAuthContextValue = {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
  }

  return (
    <AnonymousAuthContext.Provider value={value}>
      {children}
    </AnonymousAuthContext.Provider>
  )
}

export function useAnonymousAuth(): AnonymousAuthContextValue {
  const context = useContext(AnonymousAuthContext)
  if (!context) {
    throw new Error('useAnonymousAuth must be used within AnonymousAuthProvider')
  }
  return context
}
