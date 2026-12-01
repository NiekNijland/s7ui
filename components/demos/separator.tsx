import { Separator } from "@/components/ui/separator"

export default function SeparatorDemo() {
  return (
    <div className="grid max-w-sm gap-6 font-chrome type-chrome">
      <div className="grid gap-2">
        <span>Solid</span>
        <Separator />
        <span>Dotted</span>
        <Separator variant="dotted" />
      </div>
      <div className="flex h-6 items-center gap-3">
        <span>File</span>
        <Separator orientation="vertical" />
        <span>Edit</span>
        <Separator orientation="vertical" variant="dotted" />
        <span>Special</span>
      </div>
    </div>
  )
}
