import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { Shortcut } from "@/components/ui/modifier-glyphs"

export default function InputGroupDemo() {
  return (
    <div className="grid max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-url">Server:</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>afp://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="input-group-demo-url" placeholder="server.local" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="secondary">Connect</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-size">Memory:</Label>
        <InputGroup className="w-40">
          <InputGroupInput id="input-group-demo-size" defaultValue="512" inputMode="numeric" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>K</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-find">Find:</Label>
        <InputGroup>
          <InputGroupInput id="input-group-demo-find" placeholder="Search documents" />
          <InputGroupAddon align="inline-end">
            <Kbd>
              <Shortcut keys="⌘F" />
            </Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-mail">Email:</Label>
        <InputGroup>
          <InputGroupInput id="input-group-demo-mail" defaultValue="not-an-address" aria-invalid />
          <InputGroupAddon align="inline-end">
            <InputGroupText>@example.com</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-note">Comments:</Label>
        <InputGroup>
          <InputGroupTextarea id="input-group-demo-note" placeholder="Type a note…" />
          <InputGroupAddon align="block-end" className="border-t">
            <InputGroupText>0 of 200 characters</InputGroupText>
            <InputGroupButton variant="secondary" className="ml-auto">
              Save
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-group-demo-disabled">Disabled:</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="input-group-demo-disabled" defaultValue="12.00" disabled />
        </InputGroup>
      </div>
    </div>
  )
}
