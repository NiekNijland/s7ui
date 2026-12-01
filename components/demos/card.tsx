import { HardDiskIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export default function CardDemo() {
  return (
    <div className="grid max-w-3xl items-start gap-6 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Memory</CardTitle>
          <CardDescription>Built-in memory: 8,192K</CardDescription>
          <CardAction>
            <Button size="sm">Details</Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-2">
          <div className="flex justify-between">
            <span>Largest unused block</span>
            <span>5,120K</span>
          </div>
          <Progress aria-label="Memory in use" value={38} />
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button size="sm">Cancel</Button>
          <Button size="sm" variant="default">
            OK
          </Button>
        </CardFooter>
      </Card>

      <Card variant="window">
        <CardHeader>
          <CardTitle>Startup Disk</CardTitle>
          <CardDescription>Choose the disk to start up from.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <HardDiskIcon />
          <div className="grid">
            <span className="font-chrome type-chrome">Hard Disk</span>
            <span className="text-gray-dark">79.8 MB in disk, 120.4 MB available</span>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" className="sm:col-span-2">
        <CardHeader>
          <CardTitle>Small card</CardTitle>
          <CardDescription>size=&quot;sm&quot; tightens the spacing to 12px.</CardDescription>
        </CardHeader>
        <CardContent>Cards group related content in a framed panel with a 1px shadow.</CardContent>
      </Card>
    </div>
  )
}
