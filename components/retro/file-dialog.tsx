"use client"

import * as React from "react"

import { ComputerIcon, DocumentIcon, FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ListBox, type ListBoxItem } from "@/components/ui/list-box"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fileViewCollator } from "@/lib/file-view"
import { cn } from "@/lib/utils"

/*
 * The standard "Open" and "Save" file dialogs, after System 7.
 *
 * - A modal frame with no title bar (the title is there for screen
 *   readers only). At the top, a pop-up shows the current folder; open it
 *   to see the path up to the disk and the Desktop, and choose one to go
 *   there. On the right: the current disk's name, then Eject (dimmed
 *   unless you pass `onEject`), Desktop, and Open or Save (the default
 *   button) with Cancel.
 * - The list is a <ListBox> with 16px icons, sorted by name (disks
 *   first). `filter` decides which files are listed; folders and disks
 *   always are, so you can get anywhere.
 * - Save adds a "Save as:" field with the default name selected and, if
 *   you pass `onNewFolder`, a New Folder button. Documents are listed but
 *   dimmed. While the list is active and a folder is selected, the default
 *   button reads Open and goes into the folder.
 * - Keyboard: typing in the list jumps to a name; ⌘/Ctrl+↑ goes to the
 *   parent folder; ⌘/Ctrl+↓ or Enter opens; ⌘/Ctrl+D goes to the Desktop;
 *   Esc or ⌘/Ctrl+. cancels. In Save, Tab moves between the list and the
 *   field, as it did (Shift+Tab walks every control in order).
 *
 * The data is a virtual tree: the Desktop's contents, i.e. disks, and
 * maybe folders and files lying on the Desktop.
 */

type FileNode = {
  id: string
  name: string
  kind: "folder" | "file" | "disk"
  /** A 16×16 icon. Defaults to a folder, document or hard disk. */
  icon?: React.ReactNode
  children?: readonly FileNode[]
}

type FileDialogLabels = {
  /** Accessible names of the dialogs (not shown). */
  openTitle: string
  saveTitle: string
  open: string
  save: string
  cancel: string
  eject: string
  desktop: string
  newFolder: string
  saveAs: string
  /** Accessible name of the folder pop-up. */
  folderMenu: string
  /** Accessible name of the current-disk line. */
  disk: string
  newFolderPrompt: string
  newFolderName: string
  create: string
}

const DEFAULT_LABELS: FileDialogLabels = {
  openTitle: "Open a document",
  saveTitle: "Save a document",
  open: "Open",
  save: "Save",
  cancel: "Cancel",
  eject: "Eject",
  desktop: "Desktop",
  newFolder: "New Folder",
  saveAs: "Save as:",
  folderMenu: "Current folder",
  disk: "Disk",
  newFolderPrompt: "Name of new folder:",
  newFolderName: "untitled folder",
  create: "Create",
}

/** Id of the Desktop: the folder passed to `onSave`/`onNewFolder` at the top level. */
const FILE_DIALOG_DESKTOP_ID = "@desktop"

type FileDialogProps = {
  mode?: "open" | "save"
  /** The Desktop's contents: disks, and folders or files on the Desktop. */
  tree: readonly FileNode[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Element that opens the dialog (rendered with DialogTrigger asChild). */
  trigger?: React.ReactNode
  /** Folder (or disk) to start in. Defaults to the first disk, else the Desktop. */
  initialFolderId?: string | null
  /** Which files to list. Folders and disks are always listed. */
  filter?: (node: FileNode) => boolean
  /** Save: the name in the field, selected when the dialog opens. */
  defaultName?: string
  /** Open: a file was chosen. The dialog closes. */
  onOpen?: (node: FileNode) => void
  /** Save: the folder (the Desktop has id FILE_DIALOG_DESKTOP_ID) and the name. The dialog closes. */
  onSave?: (folder: FileNode, name: string) => void
  /** Cancel, Esc or ⌘/Ctrl+. The dialog closes. */
  onCancel?: () => void
  /** Enables Eject for the current disk. */
  onEject?: (disk: FileNode) => void
  /**
   * Shows New Folder (Save). Add the folder to your tree and return its id
   * to go into it, as the dialog did.
   */
  onNewFolder?: (parent: FileNode, name: string) => string | void
  labels?: Partial<FileDialogLabels>
  /** Height of the list in rows. */
  visibleRows?: number
  className?: string
}

function defaultIcon(node: FileNode) {
  if (node.icon) return node.icon
  if (node.kind === "disk") return <HardDiskIcon size={16} />
  if (node.kind === "folder") return <FolderIcon size={16} />
  return <DocumentIcon size={16} />
}

function findPath(nodes: readonly FileNode[], id: string): FileNode[] | null {
  for (const node of nodes) {
    if (node.id === id) return [node]
    if (node.children) {
      const sub = findPath(node.children, id)
      if (sub) return [node, ...sub]
    }
  }
  return null
}

/** Icon and name of a pop-up item; also what the closed pop-up shows. */
function PathItem({ icon, name }: { icon: React.ReactNode; name: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 align-middle">
      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
        {icon}
      </span>
      <span className="truncate">{name}</span>
    </span>
  )
}

const isContainer = (node: FileNode | undefined) => node !== undefined && node.kind !== "file"

function FileDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  onCancel,
  className,
  mode = "open",
  labels: labelsProp,
  ...props
}: FileDialogProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const open = openProp ?? innerOpen
  const autoFocusRef = React.useRef<HTMLElement | null>(null)
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }
  const cancel = () => {
    onCancel?.()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : cancel())}>
      {trigger && <DialogTrigger {...{ asChild: true }}>{trigger}</DialogTrigger>}
      <DialogContent
        data-slot="file-dialog"
        data-mode={mode}
        aria-describedby={undefined}
        className={cn("w-auto max-w-[calc(100%-1rem)]", className)}
        // System 7 modal dialogs ignored clicks outside them.
        onInteractOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          const target = autoFocusRef.current
          if (!target) return
          event.preventDefault()
          target.focus()
          if (target instanceof HTMLInputElement) target.select()
        }}
      >
        <DialogTitle className="sr-only">{mode === "open" ? labels.openTitle : labels.saveTitle}</DialogTitle>
        <FileDialogBody
          {...props}
          mode={mode}
          labels={labels}
          autoFocusRef={autoFocusRef}
          close={() => setOpen(false)}
          cancel={cancel}
        />
      </DialogContent>
    </Dialog>
  )
}

type BodyProps = Omit<FileDialogProps, "open" | "defaultOpen" | "onOpenChange" | "trigger" | "onCancel" | "labels"> & {
  mode: "open" | "save"
  labels: FileDialogLabels
  autoFocusRef: React.RefObject<HTMLElement | null>
  close: () => void
  cancel: () => void
}

function FileDialogBody({
  mode,
  tree,
  initialFolderId,
  filter,
  defaultName = "untitled",
  onOpen,
  onSave,
  onEject,
  onNewFolder,
  labels,
  visibleRows = mode === "save" ? 6 : 7,
  autoFocusRef,
  close,
  cancel,
}: BodyProps) {
  const fieldId = React.useId()
  const listRef = React.useRef<HTMLDivElement>(null)
  const fieldRef = React.useRef<HTMLInputElement>(null)
  // Stable callback refs: inline ones would detach and re-attach every render.
  const setListRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      if (mode !== "save") autoFocusRef.current = node
    },
    [mode, autoFocusRef],
  )
  const setFieldRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      fieldRef.current = node
      autoFocusRef.current = node
    },
    [autoFocusRef],
  )
  const save = mode === "save"

  const desktop: FileNode = { id: FILE_DIALOG_DESKTOP_ID, name: labels.desktop, kind: "folder", children: tree }
  const firstDisk = tree.find((node) => node.kind === "disk")

  const entriesOf = (folder: FileNode) =>
    [...(folder.children ?? [])]
      .filter((node) => node.kind !== "file" || !filter || filter(node))
      .sort((a, b) => Number(b.kind === "disk") - Number(a.kind === "disk") || fileViewCollator.compare(a.name, b.name))
  const firstChoice = (folder: FileNode) => entriesOf(folder).find((node) => !save || isContainer(node))

  const [folderId, setFolderId] = React.useState<string | null>(() =>
    initialFolderId !== undefined ? initialFolderId : (firstDisk?.id ?? null),
  )
  const path = (folderId !== null && findPath(tree, folderId)) || []
  const folder = path.at(-1) ?? desktop
  const entries = entriesOf(folder)

  const [selection, setSelection] = React.useState<string[]>(() => {
    if (save) return []
    const first = firstChoice(folder)
    return first ? [first.id] : []
  })
  const [name, setName] = React.useState(defaultName)
  const [target, setTarget] = React.useState<"list" | "field">(save ? "field" : "list")
  const [newFolderOpen, setNewFolderOpen] = React.useState(false)
  const [newFolderName, setNewFolderName] = React.useState(labels.newFolderName)

  const selected = entries.find((node) => node.id === selection[0])
  // The disk holding the current folder; on the Desktop, the startup (first) disk.
  const volume = path.find((node) => node.kind === "disk") ?? firstDisk
  const atDesktop = path.length === 0

  const items: ListBoxItem[] = entries.map((node) => ({
    id: node.id,
    name: node.name,
    icon: defaultIcon(node),
    disabled: save && node.kind === "file",
  }))

  const navigate = (id: string | null, selectId?: string) => {
    const next = (id !== null && findPath(tree, id)?.at(-1)) || desktop
    setFolderId(next === desktop ? null : next.id)
    const first = save && target === "field" ? undefined : firstChoice(next)
    setSelection(selectId ? [selectId] : first ? [first.id] : [])
  }

  const goUp = () => {
    if (atDesktop) return
    navigate(path.at(-2)?.id ?? null, folder.id)
  }

  const openNode = (node: FileNode | undefined) => {
    if (!node) return
    if (isContainer(node)) return navigate(node.id)
    if (save) return
    onOpen?.(node)
    close()
  }

  const commitSave = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSave?.(folder, trimmed)
    close()
  }

  // Save: with the list active and a folder selected, the default button opens it.
  const primaryOpens = !save || (target === "list" && isContainer(selected))
  const primary = () => (primaryOpens ? openNode(selected) : commitSave())
  const primaryDisabled = primaryOpens ? !selected : !name.trim()

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || newFolderOpen) return
    const command = (event.metaKey || event.ctrlKey) && !event.altKey
    if (!command) return
    if (event.key === "ArrowUp") {
      event.preventDefault()
      goUp()
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      openNode(selected)
    } else if (event.key === ".") {
      event.preventDefault()
      cancel()
    } else if (event.key.toLowerCase() === "d" && !event.shiftKey) {
      event.preventDefault()
      navigate(null)
    }
  }

  /** Save: Tab swaps between the list and the field. */
  const tabToggle = (event: React.KeyboardEvent<HTMLElement>, to: "list" | "field") => {
    if (!save || event.key !== "Tab" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    if (to === "field") {
      fieldRef.current?.focus()
      fieldRef.current?.select()
      return
    }
    if (!selected) {
      const first = firstChoice(folder)
      if (first) setSelection([first.id])
    }
    listRef.current?.focus()
  }

  const createFolder = () => {
    const trimmed = newFolderName.trim()
    if (!trimmed || !onNewFolder) return
    const id = onNewFolder(folder, trimmed)
    setNewFolderOpen(false)
    if (typeof id === "string") {
      // The new folder is in the tree on the next render; go there then.
      setFolderId(id)
      setSelection([])
    }
  }

  const pathMenu = [...path].reverse()

  return (
    <div data-slot="file-dialog-body" className="flex gap-4" onKeyDown={handleKeyDown}>
      <div className="flex w-56 min-w-0 shrink flex-col gap-2">
        <Select value={folder.id} onValueChange={(id) => navigate(id === FILE_DIALOG_DESKTOP_ID ? null : id)}>
          <SelectTrigger aria-label={labels.folderMenu} className="w-full min-w-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pathMenu.map((node) => (
              <SelectItem key={node.id} value={node.id}>
                <PathItem
                  icon={node.kind === "folder" && !node.icon ? <FolderIcon open size={16} /> : defaultIcon(node)}
                  name={node.name}
                />
              </SelectItem>
            ))}
            <SelectItem value={FILE_DIALOG_DESKTOP_ID}>
              <PathItem icon={<ComputerIcon size={16} />} name={labels.desktop} />
            </SelectItem>
          </SelectContent>
        </Select>

        <ListBox
          ref={setListRef}
          aria-label={folder.name}
          items={items}
          value={selection}
          onValueChange={setSelection}
          onOpen={(item) => openNode(entries.find((node) => node.id === item.id))}
          visibleRows={visibleRows}
          onFocus={() => setTarget("list")}
          onKeyDown={(event) => tabToggle(event, "field")}
        />

        {save && (
          <div className="flex flex-col gap-1">
            <Label htmlFor={fieldId}>{labels.saveAs}</Label>
            <Input
              ref={setFieldRef}
              id={fieldId}
              value={name}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setName(event.target.value)}
              onFocus={() => setTarget("field")}
              onKeyDown={(event) => {
                tabToggle(event, "list")
                if (event.key === "Enter" && !event.defaultPrevented) {
                  event.preventDefault()
                  commitSave()
                }
              }}
            />
          </div>
        )}
      </div>

      <div className="flex w-[88px] shrink-0 flex-col gap-2">
        <p
          data-slot="file-dialog-disk"
          className="flex h-(--s7-control-height) min-w-0 items-center gap-1 font-chrome type-chrome"
        >
          {volume && (
            <>
              <span className="sr-only">{labels.disk}: </span>
              <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                {defaultIcon(volume)}
              </span>
              <span className="truncate">{volume.name}</span>
            </>
          )}
        </p>
        <Button
          className="w-full min-w-0 px-2"
          disabled={!onEject || !volume}
          onClick={() => volume && onEject?.(volume)}
        >
          {labels.eject}
        </Button>
        <Button className="w-full min-w-0 px-2" disabled={atDesktop} onClick={() => navigate(null)}>
          {labels.desktop}
        </Button>
        {save && onNewFolder && (
          <Button
            className="w-full min-w-0 px-2"
            onClick={() => {
              setNewFolderName(labels.newFolderName)
              setNewFolderOpen(true)
            }}
          >
            {labels.newFolder}
          </Button>
        )}

        <div className="mt-auto flex flex-col gap-3 pt-2">
          {!save && <div aria-hidden="true" className="-mt-1 mb-1 h-px bg-ink" />}
          {save ? (
            <>
              <Button className="w-full min-w-0 px-2" onClick={cancel}>
                {labels.cancel}
              </Button>
              <Button variant="default" className="w-full min-w-0 px-2" disabled={primaryDisabled} onClick={primary}>
                {primaryOpens ? labels.open : labels.save}
              </Button>
            </>
          ) : (
            <>
              <Button variant="default" className="w-full min-w-0 px-2" disabled={primaryDisabled} onClick={primary}>
                {labels.open}
              </Button>
              <Button className="w-full min-w-0 px-2" onClick={cancel}>
                {labels.cancel}
              </Button>
            </>
          )}
        </div>
      </div>

      {save && onNewFolder && (
        <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
          <DialogContent
            aria-describedby={undefined}
            className="max-w-xs"
            // Back to the name field, as the Save dialog did after New Folder.
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              fieldRef.current?.focus()
              fieldRef.current?.select()
            }}
          >
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                createFolder()
              }}
            >
              <DialogTitle {...{ asChild: true }}>
                <Label htmlFor={`${fieldId}-new-folder`}>{labels.newFolderPrompt}</Label>
              </DialogTitle>
              <Input
                id={`${fieldId}-new-folder`}
                value={newFolderName}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setNewFolderName(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
              />
              <DialogFooter className="pt-3">
                <DialogClose {...{ asChild: true }}>
                  <Button>{labels.cancel}</Button>
                </DialogClose>
                <Button type="submit" variant="default" disabled={!newFolderName.trim()}>
                  {labels.create}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export { FileDialog, FILE_DIALOG_DESKTOP_ID, type FileDialogLabels, type FileDialogProps, type FileNode }
