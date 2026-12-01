"use client"

import { KeyboardViewer } from "@/components/retro/keyboard-viewer"
import { Window } from "@/components/retro/window"

export default function KeyboardViewerDemo() {
  return (
    <Window title="Keyboard Viewer" onClose={() => {}} className="w-fit max-w-full overflow-x-auto">
      <KeyboardViewer
        highlight={[
          { keys: "⌘K", label: "Search" },
          { keys: "⇧⌘P", label: "Command palette" },
        ]}
      />
    </Window>
  )
}
