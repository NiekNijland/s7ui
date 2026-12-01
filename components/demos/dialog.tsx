"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function DialogDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      <Dialog>
        <DialogTrigger asChild>
          <Button>Connect…</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect to the file server “Studio” as:</DialogTitle>
            <DialogDescription>Your name is sent in clear text.</DialogDescription>
          </DialogHeader>
          <form className="grid grid-cols-[4rem_1fr] items-center gap-2" onSubmit={(event) => event.preventDefault()}>
            <Label htmlFor="dialog-demo-name">Name:</Label>
            <Input id="dialog-demo-name" defaultValue="Guest" autoComplete="off" />
          </form>
          <DialogFooter>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="default">Connect</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button>Find…</Button>
        </DialogTrigger>
        <DialogContent variant="movable" title="Find">
          <DialogDescription>
            Drag the title bar to move this dialog (Esc while dragging puts it back), or hold Option and press the arrow
            keys.
          </DialogDescription>
          <div className="grid grid-cols-[4rem_1fr] items-center gap-2">
            <Label htmlFor="dialog-demo-find">Find:</Label>
            <Input id="dialog-demo-find" autoComplete="off" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="default">Find</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button>With close box</Button>
        </DialogTrigger>
        <DialogContent
          variant="movable"
          title={
            <>
              Sharing <span className="font-text type-ui">(3 users)</span>
            </>
          }
          showCloseButton
          closeLabel="Close Sharing"
        >
          <DialogDescription>
            A movable dialog with a close box and a title that is not plain text. Esc, the close box and the button all
            close it.
          </DialogDescription>
          <DialogFooter showCloseButton closeLabel="Done" />
        </DialogContent>
      </Dialog>
    </div>
  )
}
