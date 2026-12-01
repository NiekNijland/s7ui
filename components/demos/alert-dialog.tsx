"use client"

import { BombIcon, CautionIcon, NoteIcon, StopIcon } from "@/components/retro/alert-icons"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function AlertDialogDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>System error</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogMedia>
            <BombIcon />
          </AlertDialogMedia>
          <AlertDialogHeader>
            <AlertDialogTitle>Sorry, a system error occurred.</AlertDialogTitle>
            <AlertDialogDescription>The application “Demo” has unexpectedly quit (error 12).</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Resume</AlertDialogCancel>
            <AlertDialogAction>Restart</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Empty Trash…</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogMedia>
            <CautionIcon />
          </AlertDialogMedia>
          <AlertDialogHeader>
            <AlertDialogTitle>Empty Trash?</AlertDialogTitle>
            <AlertDialogDescription>
              The Trash contains 14 items, which use 2.3 MB of disk space. Are you sure you want to permanently remove
              these items?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Stop alert</Button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogMedia>
            <StopIcon />
          </AlertDialogMedia>
          <AlertDialogHeader>
            <AlertDialogTitle>The disk “Archive” is locked.</AlertDialogTitle>
            <AlertDialogDescription>Unlock it in the Get Info window, then try again.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Note alert</Button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogMedia>
            <NoteIcon />
          </AlertDialogMedia>
          <AlertDialogHeader>
            <AlertDialogTitle>Copy complete.</AlertDialogTitle>
            <AlertDialogDescription>32 items were copied to “Backup”.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
