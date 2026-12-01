"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"

import { AboutPanel, type AboutPanelItem } from "@/components/retro/about-panel"
import { HelpBalloonIcon, CautionIcon } from "@/components/retro/alert-icons"
import { HelpBalloonsProvider, HelpBalloonsToggle } from "@/components/retro/help-balloons"
import { Desktop } from "@/components/retro/desktop"
import { DesktopIcon } from "@/components/retro/desktop-icon"
import { ApplicationIcon, DocumentIcon, FolderIcon, HardDiskIcon, MailIcon } from "@/components/retro/icons"
import { Puzzle } from "@/components/retro/puzzle"
import { ScreensaverProvider, useScreensaver } from "@/components/retro/screensaver"
import { StartupScreen } from "@/components/retro/startup-screen"
import { StickyNote } from "@/components/retro/sticky-note"
import { SystemErrorBoundary } from "@/components/retro/system-error"
import { Trash } from "@/components/retro/trash"
import { Window } from "@/components/retro/window"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Bitmap } from "@/components/ui/bitmap"
import { useWindowManager } from "@/hooks/use-window-manager"
import {
  Menubar,
  MenubarClock,
  MenubarContent,
  MenubarEnd,
  MenubarIconTrigger,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar"

/* The s7ui mark: a seven in a box. */
const LOGO = [
  "#############",
  "#...........#",
  "#.#########.#",
  "#.#########.#",
  "#.......##..#",
  "#......##...#",
  "#.....##....#",
  "#....##.....#",
  "#....##.....#",
  "#....##.....#",
  "#...........#",
  "#############",
]

const REPO = "https://github.com/NiekNijland/s7ui"

/* Throws on purpose: Special → Crash shows the bomb. */
function Crash(): React.ReactNode {
  throw new TypeError("Crash requested from the Special menu.")
}

/*
 * A desk accessory opens frontmost: once its window has mounted (and the
 * menu has handed focus back to its title), focus the new window, which
 * activates it and scrolls it into view.
 */
function BringToFront({ id }: { id: string }) {
  const manager = useWindowManager()
  const activate = manager?.activate
  const focus = manager?.focus
  React.useEffect(() => {
    activate?.(id)
    // After the menu has put focus back on its title.
    const timer = window.setTimeout(() => focus?.(id), 50)
    return () => window.clearTimeout(timer)
    // Only when the window opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  return null
}

function ScreensaverItem() {
  const screensaver = useScreensaver()
  return <MenubarItem onSelect={() => screensaver?.start()}>Start Screensaver</MenubarItem>
}

type SiteDesktopProps = {
  children: React.ReactNode
  initialActiveId?: string
  /** Sizes of the registry files per category, for About s7ui. */
  about: { items: AboutPanelItem[]; total: number; count: number }
  /** Shown on component pages: "Close Window" goes back to the desktop. */
  closeHref?: string
}

function SiteDesktop({ children, initialActiveId, about, closeHref }: SiteDesktopProps) {
  const router = useRouter()
  const [showAbout, setShowAbout] = React.useState(false)
  const [showPuzzle, setShowPuzzle] = React.useState(false)
  const [showNote, setShowNote] = React.useState(false)
  const [trashFull, setTrashFull] = React.useState(true)
  const [confirmTrash, setConfirmTrash] = React.useState(false)
  const [crash, setCrash] = React.useState(false)

  const keepOpen = (hide: () => void) => (event?: { preventDefault: () => void }) => {
    event?.preventDefault()
    hide()
  }

  const restart = () => {
    try {
      window.sessionStorage.removeItem("s7ui:startup-seen")
    } catch {
      // Storage can be blocked; restart anyway.
    }
    window.location.reload()
  }

  return (
    <HelpBalloonsProvider>
      <ScreensaverProvider module="floppy-flock" delay={120_000} hotCorner="bottom-left" reducedMotion="disable">
        <StartupScreen
          message="Welcome to s7ui"
          extensions={[
            <FolderIcon key="folder" size={16} />,
            <DocumentIcon key="doc" size={16} />,
            <HardDiskIcon key="disk" size={16} />,
            <MailIcon key="mail" size={16} />,
          ]}
        >
          <div className="flex h-dvh flex-col overflow-hidden">
            <header>
              <Menubar aria-label="s7ui">
                <MenubarMenu>
                  <MenubarIconTrigger label="s7ui menu">
                    <Bitmap rows={LOGO} />
                  </MenubarIconTrigger>
                  <MenubarContent>
                    <MenubarItem onSelect={() => setShowAbout(true)} className="pl-[30px]">
                      About s7ui…
                    </MenubarItem>
                    <MenubarSeparator />
                    <MenubarItem onSelect={() => setShowPuzzle(true)} className="pl-1.5">
                      <ApplicationIcon size={16} />
                      Puzzle
                    </MenubarItem>
                    <MenubarItem onSelect={() => setShowNote(true)} className="pl-1.5">
                      <DocumentIcon size={16} />
                      Note Pad
                    </MenubarItem>
                  </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                  <MenubarTrigger>File</MenubarTrigger>
                  <MenubarContent>
                    <MenubarItem asChild>
                      <Link href="/">Open Components</Link>
                    </MenubarItem>
                    <MenubarItem disabled={!closeHref} onSelect={() => closeHref && router.push(closeHref)}>
                      Close Window
                    </MenubarItem>
                  </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                  <MenubarTrigger>Special</MenubarTrigger>
                  <MenubarContent>
                    <MenubarItem disabled={!trashFull} onSelect={() => setConfirmTrash(true)}>
                      Empty Trash…
                    </MenubarItem>
                    <ScreensaverItem />
                    <MenubarItem onSelect={() => setCrash(true)}>Crash</MenubarItem>
                    <MenubarSeparator />
                    <MenubarItem onSelect={restart}>Restart</MenubarItem>
                  </MenubarContent>
                </MenubarMenu>
                <MenubarEnd>
                  <MenubarClock />
                  {/* The Help menu is the balloon at the right, as in System 7. */}
                  <MenubarMenu>
                    <MenubarIconTrigger label="Help">
                      <HelpBalloonIcon />
                    </MenubarIconTrigger>
                    <MenubarContent align="end">
                      <HelpBalloonsToggle />
                      <MenubarSeparator />
                      <MenubarItem asChild>
                        <a href={REPO}>s7ui on GitHub</a>
                      </MenubarItem>
                    </MenubarContent>
                  </MenubarMenu>
                </MenubarEnd>
              </Menubar>
            </header>

            {/* Landmarks: the menu bar is the banner, the desktop (icons, windows, Trash) the main content. */}
            <main className="flex min-h-0 flex-1 flex-col">
              <Desktop
                className="min-h-0 flex-1 overflow-auto"
                pattern="gray"
                screenCorners
                initialActiveId={initialActiveId}
                iconsLabel="Desktop"
                icons={
                  <>
                    <DesktopIcon icon={<HardDiskIcon />} label="s7ui HD" asChild>
                      <Link href="/" />
                    </DesktopIcon>
                    <DesktopIcon icon={<DocumentIcon />} label="Read Me" asChild>
                      <Link href="/#read-me" />
                    </DesktopIcon>
                    <DesktopIcon icon={<FolderIcon />} label="GitHub" href={REPO} />
                  </>
                }
                trash={<Trash full={trashFull} onOpen={() => trashFull && setConfirmTrash(true)} />}
              >
                {children}

                {showAbout && (
                  <Window
                    windowId="about"
                    title="About s7ui"
                    onClose={keepOpen(() => setShowAbout(false))}
                    className="w-full max-w-xl md:absolute md:top-16 md:left-24"
                  >
                    <BringToFront id="about" />
                    <AboutPanel
                      icon={<Bitmap rows={LOGO} scale={4} />}
                      title="s7ui"
                      version={`${about.count} registry items · MIT · drawn pixel by pixel`}
                      totalMemory={about.total}
                      largestUnusedBlock={0}
                      items={about.items}
                      labels={{ totalMemory: "Source on disk:", largestUnusedBlock: "Apple artwork included:" }}
                    />
                  </Window>
                )}
                {showPuzzle && (
                  <Window
                    windowId="puzzle"
                    title="Puzzle"
                    onClose={keepOpen(() => setShowPuzzle(false))}
                    className="w-fit md:absolute md:top-24 md:left-40"
                  >
                    <BringToFront id="puzzle" />
                    <Puzzle />
                  </Window>
                )}
                {showNote && (
                  <StickyNote
                    title="Note Pad"
                    onClose={() => setShowNote(false)}
                    // The Note Pad desk accessory: a white pad with a page curl.
                    color="var(--s7-white, #fff)"
                    className="w-72 md:absolute md:top-20 md:left-56 md:z-40"
                    pages={[
                      <p key="1">Every pixel in this kit was drawn from scratch. No Apple artwork inside.</p>,
                      <p key="2">Press Alt and an arrow key on a title bar to move a window without a mouse.</p>,
                      <p key="3">Double-click a title bar to roll the window up.</p>,
                    ]}
                  />
                )}
              </Desktop>
            </main>
          </div>

          <AlertDialog open={confirmTrash} onOpenChange={setConfirmTrash}>
            <AlertDialogContent>
              <AlertDialogMedia>
                <CautionIcon />
              </AlertDialogMedia>
              <AlertDialogHeader>
                <AlertDialogTitle>The Trash contains 1 item, “Apple artwork”.</AlertDialogTitle>
                <AlertDialogDescription>
                  It is empty already: s7ui ships no Apple icons, fonts or sounds. Empty it anyway?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => setTrashFull(false)}>OK</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <SystemErrorBoundary variant="screen" backdrop="none" resetKeys={[crash]} onReset={() => setCrash(false)}>
            {crash && <Crash />}
          </SystemErrorBoundary>
        </StartupScreen>
      </ScreensaverProvider>
    </HelpBalloonsProvider>
  )
}

export { SiteDesktop, type SiteDesktopProps }
