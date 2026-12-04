import type { ReactNode } from 'react'
import { AuthFrame } from './AuthFrame'
import { LoginPhoto } from './LoginPhoto'

type AuthSplitProps = {
  photo: string | null
  children: ReactNode
}

export function AuthSplit({ photo, children }: AuthSplitProps) {
  return (
    <AuthFrame>
      <main className="grid flex-1 grid-cols-1 items-stretch gap-8 px-4 pb-8 md:grid-cols-2 md:gap-16 md:px-12 md:pb-12">
        <LoginPhoto src={photo} />
        <div className="flex min-w-0 items-center">{children}</div>
      </main>
    </AuthFrame>
  )
}
