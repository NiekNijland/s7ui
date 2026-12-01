"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

export default function ResizableDemo() {
  return (
    <div className="flex flex-col gap-6">
      <ResizablePanelGroup orientation="horizontal" className="min-h-48 max-w-lg s7-frame">
        <ResizablePanel defaultSize="35%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4">Folders</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="60%">
              <div className="flex h-full items-center justify-center p-4">Files</div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="40%">
              <div className="flex h-full items-center justify-center p-4">Preview</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>

      <ResizablePanelGroup orientation="horizontal" className="min-h-20 max-w-lg s7-frame">
        <ResizablePanel defaultSize="50%">
          <div className="flex h-full items-center justify-center p-4">Left</div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="50%">
          <div className="flex h-full items-center justify-center p-4">Right</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
