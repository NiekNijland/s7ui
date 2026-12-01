import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

export default function ScrollAreaDemo() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <ScrollArea bars="both" growBox label="Wide and tall content" className="h-56 border border-ink">
        <div className="w-[560px] p-3 font-text type-ui">
          {Array.from({ length: 30 }, (_, index) => (
            <p key={index} className="m-0">
              Line {index + 1}: this content is wider and taller than the area around it.
            </p>
          ))}
        </div>
      </ScrollArea>
      <ScrollArea label="Content that fits" className="h-56 border border-ink">
        <p className="m-0 p-3 font-text type-ui">Fits exactly: the scroll bar stays empty and white.</p>
      </ScrollArea>
      <ScrollArea bars="none" label="shadcn-style bars" className="h-[76px] border border-ink sm:col-span-2">
        <ul className="m-0 flex w-max list-none gap-4 p-3 font-text type-ui">
          {Array.from({ length: 24 }, (_, index) => (
            <li key={index} className="w-24 shrink-0 border border-ink p-2">
              Item {index + 1}
            </li>
          ))}
        </ul>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
