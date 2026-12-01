"use client"

import { Calculator } from "@/components/retro/calculator"
import { Window } from "@/components/retro/window"

export default function CalculatorDemo() {
  return (
    <Window title="Calculator" onClose={() => {}} className="w-fit">
      <Calculator />
    </Window>
  )
}
