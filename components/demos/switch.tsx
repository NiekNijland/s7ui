import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

const ITEMS = [
  { id: "sharing", label: "File Sharing", defaultChecked: true },
  { id: "balloons", label: "Show Balloons" },
  { id: "invalid", label: "Accept terms (required)", invalid: true },
  { id: "disabled", label: "AppleTalk (disabled)", disabled: true },
  { id: "disabled-on", label: "Disabled, on", disabled: true, defaultChecked: true },
]

export default function SwitchDemo() {
  return (
    <div className="grid gap-3">
      {ITEMS.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <Switch
            id={`switch-demo-${item.id}`}
            defaultChecked={item.defaultChecked}
            disabled={item.disabled}
            aria-invalid={item.invalid || undefined}
          />
          <Label htmlFor={`switch-demo-${item.id}`}>{item.label}</Label>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <Switch id="switch-demo-small" size="sm" defaultChecked />
        <Label htmlFor="switch-demo-small">Small</Label>
      </div>
    </div>
  )
}
