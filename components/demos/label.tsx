import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ROW = "min-h-(--s7-control-height) pointer-coarse:min-h-11"

export default function LabelDemo() {
  return (
    <div className="grid max-w-xs gap-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="label-demo-name">Name:</Label>
        <Input id="label-demo-name" defaultValue="Hard Disk" />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="label-demo-check" />
        <Label htmlFor="label-demo-check" className={ROW}>
          Label after a check box
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="label-demo-disabled" disabled />
        <Label htmlFor="label-demo-disabled" className={ROW}>
          Label after a disabled check box
        </Label>
      </div>
    </div>
  )
}
