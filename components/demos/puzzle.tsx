"use client"

import { Puzzle } from "@/components/retro/puzzle"
import { Window } from "@/components/retro/window"

export default function PuzzleDemo() {
  return (
    <Window title="Puzzle" onClose={() => {}} className="w-fit">
      <div className="p-4">
        <Puzzle />
      </div>
    </Window>
  )
}
