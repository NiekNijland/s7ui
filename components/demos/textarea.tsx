import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function TextareaDemo() {
  return (
    <div className="grid max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="textarea-demo-notes">Comments:</Label>
        <Textarea id="textarea-demo-notes" placeholder="Type a comment here." />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="textarea-demo-invalid">Required:</Label>
        <Textarea id="textarea-demo-invalid" aria-invalid />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="textarea-demo-disabled">Disabled:</Label>
        <Textarea id="textarea-demo-disabled" disabled defaultValue="This file is locked." />
      </div>
    </div>
  )
}
