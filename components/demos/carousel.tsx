"use client"

import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

const SLIDES = [
  { title: "Gray", pattern: "var(--s7-pattern-gray)" },
  { title: "Light", pattern: "var(--s7-pattern-light)" },
  { title: "Dark", pattern: "var(--s7-pattern-dark)" },
  { title: "Dots", pattern: "var(--s7-pattern-dots)" },
  { title: "Diagonal", pattern: "var(--s7-pattern-diagonal)" },
  { title: "Weave", pattern: "var(--s7-pattern-weave)" },
  { title: "Bricks", pattern: "var(--s7-pattern-bricks)" },
]

export default function CarouselDemo() {
  return (
    <div className="flex flex-col items-center gap-3 px-8">
      <Carousel className="w-full max-w-xs" aria-label="Desktop patterns">
        <CarouselContent>
          {SLIDES.map((slide, index) => (
            <CarouselItem key={slide.title} aria-label={`${index + 1} of ${SLIDES.length}`}>
              <figure className="m-0 border border-ink bg-paper shadow-s7">
                <div
                  className="h-40 border-b border-ink pixelated"
                  style={{ backgroundImage: slide.pattern, backgroundSize: "8px 8px" }}
                />
                <figcaption className="px-2 py-0.5 font-chrome type-chrome">{slide.title}</figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <div className="mt-3 flex justify-center">
          <CarouselIndicator />
        </div>
      </Carousel>
    </div>
  )
}
