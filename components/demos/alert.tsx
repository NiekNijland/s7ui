import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function AlertDemo() {
  return (
    <div className="grid max-w-xl gap-5">
      <Alert>
        <AlertTitle>Your changes were saved.</AlertTitle>
        <AlertDescription>The default variant has no icon; pass one with the icon prop.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <AlertTitle>A new version of this document is available.</AlertTitle>
        <AlertDescription>Open it to see what has changed since you last looked.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>The disk is almost full.</AlertTitle>
        <AlertDescription>Empty the Trash or move files to another disk to make room.</AlertDescription>
        <AlertAction>
          <Button size="sm">Empty Trash</Button>
        </AlertAction>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>The file could not be copied.</AlertTitle>
        <AlertDescription>
          <p>The disk is locked or the file is in use.</p>
          <p>Unlock the disk in Get Info and try again.</p>
        </AlertDescription>
      </Alert>
      <div className="grid gap-3">
        <Alert size="sm" variant="info">
          <AlertDescription>size=&quot;sm&quot; uses the 16px icons.</AlertDescription>
        </Alert>
        <Alert size="sm" variant="warning">
          <AlertDescription>Changes take effect after a restart.</AlertDescription>
        </Alert>
        <Alert size="sm" variant="destructive">
          <AlertDescription>The server is not responding.</AlertDescription>
        </Alert>
      </div>
    </div>
  )
}
