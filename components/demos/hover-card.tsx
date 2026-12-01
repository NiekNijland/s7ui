import { FolderIcon } from "@/components/retro/icons"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

export default function HoverCardDemo() {
  return (
    <div className="flex flex-wrap items-center gap-8 px-4 py-16">
      <HoverCard openDelay={200}>
        <HoverCardTrigger href="#" className="font-text type-ui text-ink underline underline-offset-2">
          Projects folder
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-3">
            <FolderIcon />
            <div className="flex flex-col gap-1">
              <p className="m-0 font-chrome type-chrome">Projects</p>
              <p className="m-0">12 items, 1.4 MB on disk. Last changed Monday, 9:41 AM.</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>

      <HoverCard openDelay={200}>
        <HoverCardTrigger href="#" className="font-text type-ui text-ink underline underline-offset-2">
          Below the link
        </HoverCardTrigger>
        <HoverCardContent side="bottom" align="start">
          The balloon points at whatever it explains, from any side.
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}
