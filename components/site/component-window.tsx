"use client"

import { useRouter } from "next/navigation"
import type * as React from "react"

import { Window } from "@/components/retro/window"

/* A component's docs window. Closing it goes back to the desktop. */
function ComponentWindow({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter()
  return (
    <Window
      windowId="component"
      title={title}
      // Demos often show a window with the same title: keep the two landmarks apart.
      aria-labelledby={undefined}
      aria-label={`${title} documentation`}
      zoomable
      draggable
      onClose={(event) => {
        event?.preventDefault()
        router.push("/")
      }}
    >
      {children}
    </Window>
  )
}

export { ComponentWindow }
