import { RouterProvider } from 'react-router-dom'
import { FirebaseProvider } from '@/features/core/firebase'
import { RepositoryProvider } from '@/features/core/context/RepositoryContext'
import { AnonymousAuthProvider } from '@/features/chatbot/components/AnonymousAuthProvider'
import { router } from '@/features/core/navigation/router'

function App() {
  return (
    <FirebaseProvider>
      <AnonymousAuthProvider>
        <RepositoryProvider>
          <RouterProvider router={router} />
        </RepositoryProvider>
      </AnonymousAuthProvider>
    </FirebaseProvider>
  )
}

export default App
