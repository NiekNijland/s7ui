import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const ROW = "min-h-(--s7-control-height) pointer-coarse:min-h-11"

const ITEMS = [
  { id: "off", label: "Show balloons" },
  { id: "on", label: "Locked", defaultChecked: true },
  { id: "mixed", label: "Mixed (indeterminate)", checked: "indeterminate" as const },
  { id: "disabled", label: "Disabled", disabled: true },
  { id: "disabled-on", label: "Disabled, checked", disabled: true, defaultChecked: true },
  { id: "invalid", label: "I agree (required)", invalid: true },
]

export default function CheckboxDemo() {
  return (
    <div className="grid gap-1">
      {ITEMS.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <Checkbox
            id={`checkbox-demo-${item.id}`}
            checked={item.checked}
            defaultChecked={item.defaultChecked}
            disabled={item.disabled}
            aria-invalid={item.invalid || undefined}
          />
          <Label htmlFor={`checkbox-demo-${item.id}`} className={ROW}>
            {item.label}
          </Label>
        </div>
      ))}
    </div>
  )
}
