import { paths } from '../../../app/paths'
import { ButtonLink } from '../../../components/ui/ButtonLink'
import { pluralize } from '../../../lib/format'

type ShortlistHeaderProps = {
  count: number
}

function getSubtitle(count: number) {
  if (count === 0) return 'Places you like will be saved here.'
  return `${pluralize(count, 'place')} that ${count === 1 ? 'feels' : 'feel'} like you.`
}

export function ShortlistHeader({ count }: ShortlistHeaderProps) {
  return (
    <header className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl leading-heading sm:text-4xl">Your shortlist.</h1>
        <p className="text-label text-muted">{getSubtitle(count)}</p>
      </div>
      <ButtonLink to={paths.discover} icon="layers">
        Keep discovering
      </ButtonLink>
    </header>
  )
}
