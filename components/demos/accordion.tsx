import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const ITEMS = [
  {
    value: "general",
    title: "General Information",
    body: "Kind, size, where the item is stored, and when it was created and last modified.",
  },
  {
    value: "sharing",
    title: "Sharing",
    body: "Choose who can see the folder, who can see files, and who can make changes.",
  },
  {
    value: "memory",
    title: "Memory Requirements",
    body: "Suggested size 1,024K. Minimum size 512K. Preferred size 2,048K.",
  },
]

export default function AccordionDemo() {
  return (
    <div className="grid max-w-md gap-8">
      <Accordion type="single" collapsible defaultValue="general" className="border border-ink px-2">
        {ITEMS.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent>{item.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="grid gap-2">
        <p className="font-text type-ui text-gray-dark">reveal=&quot;stepped&quot;, type=&quot;multiple&quot;</p>
        <Accordion type="multiple" reveal="stepped">
          {ITEMS.map((item) => (
            <AccordionItem key={item.value} value={item.value}>
              <AccordionTrigger>{item.title}</AccordionTrigger>
              <AccordionContent>{item.body}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  )
}
