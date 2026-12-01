"use client"

import * as ResizablePrimitive from "react-resizable-panels"

import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * Split panes with a classic splitter: a 1px double line (black, white,
 * black) between the panes. `withHandle` adds a small framed grip with
 * five ridges in the middle. While dragged (or focused), the white line
 * fills in, so the splitter reads as one 3px bar. The hit area is at
 * least --s7-target-size wide.
 *
 * Keyboard: Tab to the splitter, then the arrow keys resize and Home/End
 * jump to the limits (react-resizable-panels).
 */

function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn("flex h-full w-full font-text type-ui text-ink", className)}
      {...props}
    />
  )
}

function ResizablePanel(props: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

/* The grip: a 7×17 framed tab with five ridges, upright for side-by-side panes. */
const GRIP_UPRIGHT = [
  "#######",
  "#ooooo#",
  "#ooooo#",
  "#ooooo#",
  "#o###o#",
  "#ooooo#",
  "#o###o#",
  "#ooooo#",
  "#o###o#",
  "#ooooo#",
  "#o###o#",
  "#ooooo#",
  "#o###o#",
  "#ooooo#",
  "#ooooo#",
  "#ooooo#",
  "#######",
]
const GRIP_FLAT = GRIP_UPRIGHT[0].split("").map((_, x) => GRIP_UPRIGHT.map((row) => row[x]).join(""))

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "group/handle relative flex shrink-0 items-center justify-center bg-paper outline-hidden",
        // Side by side (the separator is vertical): a 3px column, black-white-black.
        "aria-[orientation=vertical]:w-[3px] aria-[orientation=vertical]:border-x aria-[orientation=vertical]:border-ink",
        // Stacked (the separator is horizontal): a 3px row.
        "aria-[orientation=horizontal]:h-[3px] aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:border-y aria-[orientation=horizontal]:border-ink",
        // Hit area.
        "after:absolute after:content-['']",
        "aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=vertical]:after:left-1/2 aria-[orientation=vertical]:after:w-(--s7-target-size) aria-[orientation=vertical]:after:-translate-x-1/2",
        "aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:h-(--s7-target-size) aria-[orientation=horizontal]:after:-translate-y-1/2",
        // Dragging or focused: the white line fills in.
        "data-[separator=active]:bg-ink data-[separator=focus]:bg-ink",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink focus-visible:outline-dotted",
        "data-[separator=disabled]:border-gray-mid",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div
          data-slot="resizable-grip"
          className="pointer-events-none z-10 flex shrink-0 bg-paper text-ink forced-color-adjust-none"
        >
          <Bitmap rows={GRIP_UPRIGHT} className="group-aria-[orientation=horizontal]/handle:hidden" />
          <Bitmap rows={GRIP_FLAT} className="hidden group-aria-[orientation=horizontal]/handle:block" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
