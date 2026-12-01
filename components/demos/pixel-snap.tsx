import { PixelSnap } from "@/components/ui/pixel-snap"

/*
 * Two labels centred in boxes of an odd width, so the text would start
 * half a pixel off the grid. Look at them on a 1× screen: the left one is
 * smeared into gray columns, the snapped one stays crisp.
 */
export default function PixelSnapDemo() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col items-start gap-1">
          <div className="flex h-6 w-[121px] items-center justify-center border border-ink bg-paper">
            <span className="font-chrome type-chrome">Shut Down</span>
          </div>
          <p className="m-0 font-text type-ui text-gray-dark">Without</p>
        </div>
        <div className="flex flex-col items-start gap-1">
          <div className="flex h-6 w-[121px] items-center justify-center border border-ink bg-paper">
            <span className="px-px font-chrome type-chrome">
              Shut Down
              <PixelSnap />
            </span>
          </div>
          <p className="m-0 font-text type-ui text-gray-dark">With PixelSnap</p>
        </div>
      </div>
      <p className="m-0 max-w-md font-text type-ui text-gray-dark">
        At 1× (zoom in on a screenshot) the unsnapped label may start at x.5 and smear into gray; the snapped one moves
        its text to the nearest whole pixel. On a 2× screen both look the same.
      </p>
    </div>
  )
}
