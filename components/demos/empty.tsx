import { FolderIcon, TrashIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyDemo() {
  return (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderIcon />
          </EmptyMedia>
          <EmptyTitle>No documents yet</EmptyTitle>
          <EmptyDescription>Create a document or drag files into this folder to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex gap-3">
            <Button>Import…</Button>
            <Button variant="default">New</Button>
          </div>
        </EmptyContent>
      </Empty>
      <Empty className="s7-frame">
        <EmptyHeader>
          <EmptyMedia>
            <TrashIcon />
          </EmptyMedia>
          <EmptyTitle>The Trash is empty</EmptyTitle>
          <EmptyDescription>Items you throw away appear here until you empty the Trash.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
