import type { ReactNode } from 'react'
import { buttonClasses } from '../../../components/ui/buttonStyles'
import type { ProviderName } from '../providers'
import { AppleMark, GoogleMark } from './ProviderMarks'

type ContinueWithProps = {
  onProvider: (provider: ProviderName) => void
}

export function ContinueWith({ onProvider }: ContinueWithProps) {
  return (
    <>
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        or continue with
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ProviderButton mark={<AppleMark />} onClick={() => onProvider('apple')}>
          Apple
        </ProviderButton>
        <ProviderButton mark={<GoogleMark />} onClick={() => onProvider('google')}>
          Google
        </ProviderButton>
      </div>
    </>
  )
}

type ProviderButtonProps = {
  mark: ReactNode
  children: string
  onClick: () => void
}

function ProviderButton({ mark, children, onClick }: ProviderButtonProps) {
  return (
    <button type="button" onClick={onClick} className={buttonClasses('secondary', 'w-full')}>
      {mark}
      {children}
    </button>
  )
}
