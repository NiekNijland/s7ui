"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function TabsDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Tabs defaultValue="general" className="max-w-md">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="views">Views</TabsTrigger>
          <TabsTrigger value="sharing">Sharing</TabsTrigger>
          <TabsTrigger value="locked" disabled>
            Locked
          </TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="flex flex-col gap-3">
          <p>Settings that apply to every window.</p>
          <div className="flex items-center gap-2">
            <Checkbox id="tabs-blink" defaultChecked />
            <Label htmlFor="tabs-blink">Blink the insertion point</Label>
          </div>
          <div className="flex justify-end">
            <Button variant="default">Save</Button>
          </div>
        </TabsContent>
        <TabsContent value="views">Icons snap to an invisible grid when you move them.</TabsContent>
        <TabsContent value="sharing">Nobody else can see this folder.</TabsContent>
      </Tabs>

      <Tabs defaultValue="memory" orientation="vertical" className="max-w-md">
        <TabsList>
          <TabsTrigger value="memory">Memory</TabsTrigger>
          <TabsTrigger value="sound">Sound</TabsTrigger>
          <TabsTrigger value="mouse">Mouse</TabsTrigger>
        </TabsList>
        <TabsContent value="memory">Disk cache: 256K.</TabsContent>
        <TabsContent value="sound">Alert volume: 5.</TabsContent>
        <TabsContent value="mouse">Tracking speed: fast.</TabsContent>
      </Tabs>

      <Tabs defaultValue="all" className="max-w-md">
        <TabsList variant="line">
          <TabsTrigger value="all">All Files</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="labels">Labels</TabsTrigger>
        </TabsList>
        <TabsContent value="all">24 items, 3.2 MB in disk.</TabsContent>
        <TabsContent value="recent">Opened today: 4 items.</TabsContent>
        <TabsContent value="labels">Essential, Hot, In Progress.</TabsContent>
      </Tabs>
    </div>
  )
}
