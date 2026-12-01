"use client"

import { Button } from "@/components/ui/button"
import { toast, Toaster } from "@/components/ui/sonner"

export default function SonnerDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Toaster />
      <Button
        onClick={() =>
          toast("Document saved", {
            description: "“Quarterly Report” was saved to the Documents folder.",
            action: { label: "Open", onClick: () => undefined },
          })
        }
      >
        Default
      </Button>
      <Button onClick={() => toast.success("Copy complete", { description: "12 items were copied to Backup." })}>
        Success
      </Button>
      <Button onClick={() => toast.info("New mail", { description: "You have 3 new messages." })}>Info</Button>
      <Button
        onClick={() =>
          toast.warning("Disk almost full", {
            description: "Only 2.1 MB is left on the hard disk.",
            cancel: { label: "Later", onClick: () => undefined },
            action: { label: "Empty Trash", onClick: () => undefined },
          })
        }
      >
        Warning
      </Button>
      <Button
        onClick={() =>
          toast.error("The file could not be opened", { description: "It is in use by another application." })
        }
      >
        Error
      </Button>
      <Button
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
            loading: "Printing…",
            success: "Printed 4 pages",
            error: "The printer could not be found",
          })
        }
      >
        Loading
      </Button>
    </div>
  )
}
