import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * System 7 group box: a 1px frame with its title cut into the top line.
 * It is a real <fieldset> + <legend>, so the title names the group for
 * assistive tech and `disabled` disables every control inside (and grays
 * the frame and title).
 *
 *   <GroupBox title="Sound">…</GroupBox>
 *   <GroupBox><GroupBoxTitle>Sound</GroupBoxTitle>…</GroupBox>
 */

type GroupBoxProps = Omit<React.ComponentProps<"fieldset">, "title"> & {
  /** Shorthand for a <GroupBoxTitle> as the first child. */
  title?: React.ReactNode
}

function GroupBox({ className, title, children, ...props }: GroupBoxProps) {
  return (
    <fieldset
      data-slot="group-box"
      className={cn(
        "group/group-box m-0 min-w-0 border border-ink px-3 pt-1 pb-3 text-ink disabled:border-gray-mid",
        className,
      )}
      {...props}
    >
      {title != null && <GroupBoxTitle>{title}</GroupBoxTitle>}
      {children}
    </fieldset>
  )
}

function GroupBoxTitle({ className, ...props }: React.ComponentProps<"legend">) {
  return (
    <legend
      data-slot="group-box-title"
      className={cn("-ml-1 px-1 font-chrome type-chrome text-ink group-disabled/group-box:text-gray-mid", className)}
      {...props}
    />
  )
}

export { GroupBox, GroupBoxTitle, type GroupBoxProps }
