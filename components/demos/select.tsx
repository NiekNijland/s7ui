import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/* System 7 put the title to the left of the pop-up box, on the same line. */
const ROW = "flex items-center gap-2"

export default function SelectDemo() {
  return (
    <div className="grid gap-4">
      <div className={ROW}>
        <Label htmlFor="select-demo-colors">Colors:</Label>
        <Select defaultValue="256">
          <SelectTrigger id="select-demo-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">Black &amp; White</SelectItem>
            <SelectItem value="4">4 Grays</SelectItem>
            <SelectItem value="16">16 Colors</SelectItem>
            <SelectItem value="256">256 Colors</SelectItem>
            <SelectItem value="thousands" disabled>
              Thousands
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className={ROW}>
        <Label htmlFor="select-demo-label">Label (popper):</Label>
        <Select>
          <SelectTrigger id="select-demo-label">
            <SelectValue placeholder="None" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              <SelectLabel>Labels</SelectLabel>
              <SelectItem value="essential">Essential</SelectItem>
              <SelectItem value="hot">Hot</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectItem value="cool">Cool</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className={ROW}>
        <Label htmlFor="select-demo-small">Size:</Label>
        <Select defaultValue="12">
          <SelectTrigger id="select-demo-small" size="sm" className="min-w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["9", "10", "12", "14", "18", "24"].map((size) => (
              <SelectItem key={size} value={size}>
                {size} pt
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={ROW}>
        <Label htmlFor="select-demo-disabled">Network:</Label>
        <Select defaultValue="local" disabled>
          <SelectTrigger id="select-demo-disabled">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="local">Local network</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
