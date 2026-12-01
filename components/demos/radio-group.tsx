import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const ROW = "min-h-(--s7-control-height) pointer-coarse:min-h-11"

const SPEEDS = [
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
  { value: "tablet", label: "Tablet", disabled: true },
]

export default function RadioGroupDemo() {
  return (
    <div className="flex flex-wrap items-start gap-12">
      <div className="grid gap-1">
        <p id="radio-demo-speed" className="font-chrome type-chrome">
          Mouse tracking:
        </p>
        <RadioGroup defaultValue="normal" aria-labelledby="radio-demo-speed" className="gap-0">
          {SPEEDS.map((speed) => (
            <div key={speed.value} className="flex items-center gap-2">
              <RadioGroupItem value={speed.value} id={`radio-demo-${speed.value}`} disabled={speed.disabled} />
              <Label htmlFor={`radio-demo-${speed.value}`} className={ROW}>
                {speed.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <div className="grid gap-1">
        <p id="radio-demo-off" className="font-chrome type-chrome text-gray-dark">
          Disabled group:
        </p>
        <RadioGroup defaultValue="a" disabled aria-labelledby="radio-demo-off" className="gap-0">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="a" id="radio-demo-off-a" />
            <Label htmlFor="radio-demo-off-a" className={ROW}>
              Chosen
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="b" id="radio-demo-off-b" />
            <Label htmlFor="radio-demo-off-b" className={ROW}>
              Not chosen
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  )
}
