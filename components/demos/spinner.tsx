import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function SpinnerDemo() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-6">
        <Spinner />
        <Spinner className="size-8" />
        <Spinner className="size-12" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button disabled>
          <Spinner label="Connecting" />
          Connecting…
        </Button>
        <span className="inline-flex items-center gap-2 font-text type-ui">
          <Spinner label="Searching" />
          Searching “Hard Disk”…
        </span>
      </div>
    </div>
  )
}
