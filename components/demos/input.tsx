import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function InputDemo() {
  return (
    <div className="grid max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="input-demo-name">Name:</Label>
        <Input id="input-demo-name" placeholder="untitled folder" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-filled">Folder:</Label>
        <Input id="input-demo-filled" defaultValue="Documents" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-focus">With focus (2px frame):</Label>
        <Input id="input-demo-focus" defaultValue="Click or tab here" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-invalid">Email:</Label>
        <Input id="input-demo-invalid" type="email" defaultValue="not-an-address" aria-invalid />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-disabled">Disabled:</Label>
        <Input id="input-demo-disabled" defaultValue="Locked" disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-file">File:</Label>
        <Input id="input-demo-file" type="file" />
      </div>
    </div>
  )
}
