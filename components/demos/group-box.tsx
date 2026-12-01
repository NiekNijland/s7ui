import { Checkbox } from "@/components/ui/checkbox"
import { GroupBox, GroupBoxTitle } from "@/components/ui/group-box"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const ROW = "min-h-(--s7-control-height) pointer-coarse:min-h-11"

export default function GroupBoxDemo() {
  return (
    <div className="flex flex-wrap items-stretch gap-6">
      <GroupBox title="Startup Disk" className="w-60">
        <RadioGroup defaultValue="hd" className="gap-0">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="hd" id="group-box-demo-hd" />
            <Label htmlFor="group-box-demo-hd" className={ROW}>
              Hard Disk
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="floppy" id="group-box-demo-floppy" />
            <Label htmlFor="group-box-demo-floppy" className={ROW}>
              Floppy Disk
            </Label>
          </div>
        </RadioGroup>
      </GroupBox>
      <GroupBox className="w-60">
        <GroupBoxTitle>Sharing</GroupBoxTitle>
        <div className="flex items-center gap-2">
          <Label htmlFor="group-box-demo-owner">Owner:</Label>
          <Input id="group-box-demo-owner" defaultValue="Guest" />
        </div>
      </GroupBox>
      <GroupBox title="Disabled" disabled className="w-60">
        <div className="flex items-center gap-2">
          <Checkbox id="group-box-demo-disabled" defaultChecked />
          <Label htmlFor="group-box-demo-disabled" className={ROW}>
            File sharing on
          </Label>
        </div>
      </GroupBox>
    </div>
  )
}
