import type { User } from '../../types/user'
import { AccountMenu } from './AccountMenu'
import { BrandLogo } from './BrandLogo'
import { PrimaryNav } from './PrimaryNav'

type AppHeaderProps = {
  user: User | null
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between gap-2 border-b border-line bg-white px-4 sm:h-22 sm:gap-4 sm:px-8 lg:px-16">
      <BrandLogo />
      <PrimaryNav />
      <AccountMenu user={user} />
    </header>
  )
}
