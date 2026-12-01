import { ApplicationIcon, DocumentIcon, FolderIcon, MailIcon } from "@/components/retro/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"

const FILES = [
  { name: "Read Me", kind: "document", Icon: DocumentIcon },
  { name: "Projects", kind: "folder", Icon: FolderIcon },
  { name: "TeachText", kind: "application program", Icon: ApplicationIcon },
]

export default function ItemDemo() {
  return (
    <div className="grid max-w-md gap-8">
      <ItemGroup>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <MailIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              Mail <Badge label="hot">3 new</Badge>
            </ItemTitle>
            <ItemDescription>Messages arrive here when you are connected.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm">Open</Button>
          </ItemActions>
        </Item>
        <Item variant="muted">
          <ItemContent>
            <ItemTitle>Muted item</ItemTitle>
            <ItemDescription>A gray dotted outline, for secondary rows.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>

      <ItemGroup className="gap-0 s7-frame">
        {FILES.map(({ name, kind, Icon }, index) => (
          <div key={name} role="listitem" className="contents">
            {index > 0 && <ItemSeparator />}
            <Item asChild size="sm">
              <a href="#item" aria-current={index === 1 ? "true" : undefined}>
                <ItemMedia variant="icon">
                  <Icon size={16} />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription>{kind}</ItemDescription>
                </ItemContent>
              </a>
            </Item>
          </div>
        ))}
      </ItemGroup>

      <ItemGroup className="border border-ink">
        {FILES.map(({ name, kind, Icon }) => (
          <Item key={name} size="xs" role="listitem">
            <ItemMedia variant="icon">
              <Icon size={16} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="font-text type-ui">{name}</ItemTitle>
              <ItemDescription>{kind}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}
