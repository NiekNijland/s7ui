import { Button } from "@/components/ui/button"

export default function ButtonDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="default">OK</Button>
        <Button>Cancel</Button>
        <Button variant="outline">Options…</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Erase Disk</Button>
        <Button variant="link">Learn more</Button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Add">
          +
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button aria-pressed="true">Pressed</Button>
        <Button disabled>Disabled</Button>
        <Button variant="default" disabled>
          Disabled default
        </Button>
      </div>
      <div data-s7-density="comfortable" className="flex flex-wrap items-center gap-4">
        <Button variant="default">Comfortable OK</Button>
        <Button>Comfortable Cancel</Button>
      </div>
    </div>
  )
}
