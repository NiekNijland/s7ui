"use client"

import { AboutPanel } from "@/components/retro/about-panel"
import { Window } from "@/components/retro/window"
import { ApplicationIcon, ComputerIcon, FolderIcon } from "@/components/retro/icons"

// Example values only: not measured from any real system.
const EXAMPLE_ITEMS = [
  { id: "system", name: "System Software", icon: <ComputerIcon size={16} />, size: 2048, used: 1700 },
  { id: "files", name: "Finder", icon: <FolderIcon size={16} />, size: 512, used: 300 },
  { id: "app", name: "Text Editor", icon: <ApplicationIcon size={16} />, size: 1024, used: 640 },
]

export default function AboutPanelDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Window title="About This Computer" onClose={() => {}} className="max-w-xl">
        <AboutPanel
          icon={<ComputerIcon scale={2} />}
          title="Example System 1.0"
          version="Example data"
          totalMemory={8192}
          largestUnusedBlock={4608}
          items={EXAMPLE_ITEMS}
        />
      </Window>
      <p className="font-text type-ui text-gray-dark">All numbers above are examples, not measurements.</p>
    </div>
  )
}
