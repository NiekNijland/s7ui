import type { ReactNode } from "react"

import {
  ApplicationIcon,
  ComputerIcon,
  DocumentIcon,
  DocumentsIcon,
  FloppyIcon,
  FolderIcon,
  HardDiskIcon,
  MailIcon,
  PersonCardIcon,
  TrashIcon,
  type IconProps,
} from "@/components/retro/icons"
import { fileLabelClass } from "@/components/retro/file-label"

const SET: { name: string; Icon: (props: IconProps) => ReactNode }[] = [
  { name: "Folder", Icon: FolderIcon },
  { name: "Open folder", Icon: (props) => <FolderIcon open {...props} /> },
  { name: "Document", Icon: DocumentIcon },
  { name: "Documents", Icon: DocumentsIcon },
  { name: "Application", Icon: ApplicationIcon },
  { name: "Hard disk", Icon: HardDiskIcon },
  { name: "Floppy", Icon: FloppyIcon },
  { name: "Computer", Icon: ComputerIcon },
  { name: "Trash", Icon: TrashIcon },
  { name: "Full Trash", Icon: (props) => <TrashIcon full {...props} /> },
  { name: "Mail", Icon: MailIcon },
  { name: "Person card", Icon: PersonCardIcon },
]

export default function IconsDemo() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-4 p-0">
        {SET.map(({ name, Icon }) => (
          <li key={name} className="flex flex-col items-center gap-1">
            <div className="flex items-end gap-2">
              <Icon />
              <Icon size={16} />
            </div>
            <span className="font-chrome type-chrome whitespace-nowrap">{name}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4 border-t border-ink pt-4">
        <span className="font-chrome type-chrome">With a label:</span>
        <FolderIcon className={fileLabelClass("project-1")} title="Folder, label Project 1" />
        <DocumentIcon className={fileLabelClass("hot")} title="Document, label Hot" />
        <ComputerIcon className={fileLabelClass("cool")} title="Computer, label Cool" />
        <ApplicationIcon className={fileLabelClass("in-progress")} title="Application, label In Progress" />
      </div>
    </div>
  )
}
