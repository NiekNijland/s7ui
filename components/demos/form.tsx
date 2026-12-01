"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import * as React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const schema = z.object({
  name: z.string().min(2, "The name must be at least 2 characters."),
  email: z.email("Type a valid email address."),
  updates: z.boolean(),
})

type Values = z.infer<typeof schema>

export default function FormDemo() {
  const [sent, setSent] = React.useState<Values | null>(null)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", updates: true },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(setSent)} className="grid max-w-sm gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name:</FormLabel>
              <FormControl>
                <Input placeholder="Your name" {...field} />
              </FormControl>
              <FormDescription>As it appears on the registration card.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email:</FormLabel>
              <FormControl>
                <Input type="email" placeholder="name@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="updates"
          render={({ field }) => (
            <FormItem className="flex items-center gap-2">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
              </FormControl>
              <FormLabel>Send me product news</FormLabel>
            </FormItem>
          )}
        />
        <div className="flex items-center justify-end gap-4 pt-1">
          {sent && (
            <p role="status" className="m-0 mr-auto font-text type-ui text-ink">
              Registered {sent.name}.
            </p>
          )}
          <Button type="button" onClick={() => form.reset()}>
            Cancel
          </Button>
          <Button type="submit" variant="default">
            Register
          </Button>
        </div>
      </form>
    </Form>
  )
}
