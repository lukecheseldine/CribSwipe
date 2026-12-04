import { Card } from '../../../components/ui/Card'
import { PhotoLightbox } from '../../../components/ui/PhotoLightbox'
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts'
import { usePhotoViewer } from '../../../hooks/usePhotoViewer'
import { useSwipe } from '../../../hooks/useSwipe'
import type { Listing } from '../../../types/listing'
import type { Decision } from '../types'
import { DecisionControls } from './DecisionControls'
import { ListingDetails } from './ListingDetails'
import { ListingPhoto } from './ListingPhoto'

type ListingCardProps = {
  listing: Listing
  onDecision: (decision: Decision) => void
}

export function ListingCard({ listing, onDecision }: ListingCardProps) {
  const viewer = usePhotoViewer(listing.photos.length)
  const { swipe, handlers, style } = useSwipe({
    onSwipe: (direction) => onDecision(direction === 'right' ? 'like' : 'pass'),
  })
  const pass = () => swipe('left')
  const like = () => swipe('right')

  useKeyboardShortcuts({ ArrowLeft: pass, ArrowRight: like }, { enabled: !viewer.isOpen })

  return (
    <>
      <Card
        as="article"
        aria-label={listing.title}
        style={style}
        {...handlers}
        className="flex h-auto touch-pan-y flex-col overflow-hidden select-none md:h-full md:flex-row"
      >
        <ListingPhoto
          listing={listing}
          carousel={viewer.carousel}
          onOpenFullscreen={() => viewer.open()}
          className="h-80 shrink-0 md:h-auto md:flex-1"
        />
        <div className="flex w-full min-w-0 shrink-0 flex-col justify-between gap-4 p-5 md:w-117 md:p-9">
          <ListingDetails listing={listing} />
          <DecisionControls onPass={pass} onLike={like} />
        </div>
      </Card>
      <PhotoLightbox
        open={viewer.isOpen}
        onClose={viewer.close}
        photos={listing.photos}
        carousel={viewer.carousel}
        title={listing.title}
      />
    </>
  )
}
