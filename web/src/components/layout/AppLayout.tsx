import { Outlet } from 'react-router'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { AppHeader } from './AppHeader'

export function AppLayout() {
  const user = useCurrentUser()

  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="px-4 py-6 sm:px-8 sm:py-9 lg:px-16">
        <Outlet />
      </main>
    </div>
  )
}
