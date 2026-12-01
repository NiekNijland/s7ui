import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"

/* System 7 put the title to the left of the pop-up box, on the same line. */
const ROW = "flex items-center gap-2"

export default function NativeSelectDemo() {
  return (
    <div className="grid gap-4">
      <div className={ROW}>
        <Label htmlFor="native-select-demo-view">View:</Label>
        <NativeSelect id="native-select-demo-view" defaultValue="name">
          <NativeSelectOption value="icon">by Icon</NativeSelectOption>
          <NativeSelectOption value="small-icon">by Small Icon</NativeSelectOption>
          <NativeSelectOption value="name">by Name</NativeSelectOption>
          <NativeSelectOption value="date">by Date</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className={ROW}>
        <Label htmlFor="native-select-demo-groups">Font:</Label>
        <NativeSelect id="native-select-demo-groups" size="sm">
          <NativeSelectOptGroup label="Screen fonts">
            <NativeSelectOption>Pixel</NativeSelectOption>
            <NativeSelectOption>Inter</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Code">
            <NativeSelectOption>JetBrains Mono</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
      </div>
      <div className={ROW}>
        <Label htmlFor="native-select-demo-invalid">Required:</Label>
        <NativeSelect id="native-select-demo-invalid" aria-invalid defaultValue="">
          <NativeSelectOption value="" disabled>
            Choose…
          </NativeSelectOption>
          <NativeSelectOption value="a">Option A</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className={ROW}>
        <Label htmlFor="native-select-demo-disabled">Locked:</Label>
        <NativeSelect id="native-select-demo-disabled" disabled>
          <NativeSelectOption>Read only</NativeSelectOption>
        </NativeSelect>
      </div>
    </div>
  )
}
