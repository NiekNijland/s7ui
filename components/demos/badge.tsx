import { Badge } from "@/components/ui/badge"

export default function BadgeDemo() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="outline" label="essential">
          Essential
        </Badge>
        <Badge variant="outline" label="hot">
          Hot
        </Badge>
        <Badge variant="outline" label="in-progress">
          In Progress
        </Badge>
        <Badge variant="outline" label="cool">
          Cool
        </Badge>
        <Badge variant="outline" label="personal">
          Personal
        </Badge>
        <Badge variant="outline" label="project-1">
          Project 1
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-3 font-text type-ui">
        <span>As a link:</span>
        <Badge asChild variant="outline">
          <a href="#badge">v7.1</a>
        </Badge>
        <Badge asChild label="hot">
          <a href="#badge">3 new</a>
        </Badge>
      </div>
    </div>
  )
}
