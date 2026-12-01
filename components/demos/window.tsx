"use client"

import { Window } from "@/components/retro/window"
import { Button } from "@/components/ui/button"
import { WindowManagerProvider, useWindowManager } from "@/hooks/use-window-manager"

function Reopen({ ids }: { ids: { id: string; title: string }[] }) {
  const manager = useWindowManager()
  const closed = ids.filter(({ id }) => manager?.windows[id]?.closed)
  if (closed.length === 0) return null
  return (
    <div className="flex flex-wrap gap-3">
      {closed.map(({ id, title }) => (
        <Button key={id} size="sm" onClick={(event) => manager?.open(id, { from: event.currentTarget })}>
          Open “{title}”
        </Button>
      ))}
    </div>
  )
}

export default function WindowDemo() {
  return (
    <WindowManagerProvider initialActiveId="front">
      <div className="flex flex-col gap-4">
        <div className="grid gap-6 md:grid-cols-2">
          <Window
            windowId="front"
            title="Active window"
            closable
            zoomable
            draggable
            scroll="both"
            growBox
            header={
              <>
                <span>12 items</span>
                <span>3.2 MB available</span>
              </>
            }
            className="h-64"
          >
            <div className="w-[520px] space-y-2 p-4 font-text type-ui">
              <p className="m-0">
                Drag the title bar (Esc cancels, Alt+Arrow keys move it), click the title to roll the window up, or
                click the other window.
              </p>
              {Array.from({ length: 12 }, (_, index) => (
                <p key={index} className="m-0">
                  Item {index + 1}
                </p>
              ))}
            </div>
          </Window>
          <Window windowId="back" title="Inactive window" closable zoomable draggable className="h-64">
            <div className="flex flex-col gap-4 p-4 font-text type-ui">
              <p className="m-0">Click here: this window comes to the front and gets the stripes.</p>
              <Button variant="default" className="self-end">
                OK
              </Button>
            </div>
          </Window>
        </div>
        <Reopen
          ids={[
            { id: "front", title: "Active window" },
            { id: "back", title: "Inactive window" },
          ]}
        />
      </div>
    </WindowManagerProvider>
  )
}
