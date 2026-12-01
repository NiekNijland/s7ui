import { DocumentIcon, FolderIcon } from "@/components/retro/icons"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const FILES = [
  { name: "Annual Report", kind: "document", size: "48K", modified: "Mon, Mar 2, 1992" },
  { name: "Budget 1992", kind: "spreadsheet", size: "12K", modified: "Tue, Feb 18, 1992" },
  { name: "Letters", kind: "folder", size: "—", modified: "Fri, Feb 14, 1992" },
  { name: "Meeting Notes", kind: "document", size: "4K", modified: "Mon, Mar 2, 1992" },
  { name: "Price List", kind: "document", size: "8K", modified: "Thu, Jan 30, 1992" },
]

export default function TableDemo() {
  return (
    <div className="border border-ink shadow-s7">
      <Table>
        <TableCaption className="pb-2">5 items, sorted by name.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead aria-sort="ascending">Name</TableHead>
            <TableHead className="text-right">Size</TableHead>
            <TableHead className="max-sm:hidden">Kind</TableHead>
            <TableHead className="max-sm:hidden">Last Modified</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FILES.map((file) => (
            <TableRow key={file.name} data-state={file.name === "Budget 1992" ? "selected" : undefined}>
              <TableCell className="w-full">
                <div className="flex items-center gap-1.5">
                  {file.kind === "folder" ? <FolderIcon size={16} /> : <DocumentIcon size={16} />}
                  <span data-slot="table-cell-text" className="-mx-0.5 px-0.5">
                    {file.name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{file.size}</TableCell>
              <TableCell className="max-sm:hidden">{file.kind}</TableCell>
              <TableCell className="max-sm:hidden">{file.modified}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell className="text-right tabular-nums">72K</TableCell>
            <TableCell className="max-sm:hidden" colSpan={2} />
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
