import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"
import { ScrollArrowGlyph } from "@/components/ui/pixel-glyphs"

export default function ButtonGroupDemo() {
  return (
    <div className="flex flex-col items-start gap-5">
      <ButtonGroup aria-label="Edit">
        <Button>Cut</Button>
        <Button>Copy</Button>
        <Button>Paste</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Navigation and view">
        <ButtonGroup>
          <Button size="icon" aria-label="Back">
            <ScrollArrowGlyph direction="left" />
          </Button>
          <Button size="icon" aria-label="Forward">
            <ScrollArrowGlyph direction="right" />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline">by Icon</Button>
          <Button variant="outline">by Name</Button>
        </ButtonGroup>
      </ButtonGroup>

      <ButtonGroup aria-label="Page">
        <ButtonGroupText>Page</ButtonGroupText>
        <Input aria-label="Page number" defaultValue="12" className="w-14" />
        <Button>Go</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Zoom">
        <Button variant="ghost">Zoom In</Button>
        <ButtonGroupSeparator />
        <Button variant="ghost">Zoom Out</Button>
      </ButtonGroup>

      <ButtonGroup orientation="vertical" aria-label="Arrange">
        <Button>Bring to Front</Button>
        <Button>Send to Back</Button>
        <Button disabled>Group</Button>
      </ButtonGroup>
    </div>
  )
}
