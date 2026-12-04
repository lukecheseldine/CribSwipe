import { Button } from '../../../components/ui/Button'
import { ButtonLink } from '../../../components/ui/ButtonLink'

type ListingToolbarProps = {
  back: { to: string; label: string }
  saved: boolean
  onToggleSaved: () => void
  onShare: () => void
  shareCopied: boolean
}

export function ListingToolbar({
  back,
  saved,
  onToggleSaved,
  onShare,
  shareCopied,
}: ListingToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-6">
      <ButtonLink to={back.to} icon="arrowLeft" className="justify-self-start">
        {back.label}
      </ButtonLink>
      <p className="text-label sm:text-center">Your next chapter</p>
      <div className="flex gap-3 sm:justify-self-end">
        <Button icon="share" onClick={onShare}>
          {shareCopied ? 'Link copied' : 'Share'}
        </Button>
        <Button
          icon="heart"
          variant={saved ? 'primary' : 'secondary'}
          aria-pressed={saved}
          onClick={onToggleSaved}
        >
          {saved ? 'Saved' : 'Save'}
        </Button>
      </div>
    </div>
  )
}
