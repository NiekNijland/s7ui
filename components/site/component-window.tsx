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
