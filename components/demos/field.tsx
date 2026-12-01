import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

export default function FieldDemo() {
  return (
    <div className="w-full max-w-md">
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Sharing Setup</FieldLegend>
          <FieldDescription>Identify this computer on the network.</FieldDescription>
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldLabel htmlFor="field-demo-owner" className="w-28">
                Owner Name:
              </FieldLabel>
              <Input id="field-demo-owner" defaultValue="Guest" />
            </Field>
            <Field data-invalid="true">
              <FieldLabel htmlFor="field-demo-password">Owner Password:</FieldLabel>
              <Input id="field-demo-password" type="password" defaultValue="abc" aria-invalid />
              <FieldError>The password must be at least 8 characters.</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="field-demo-name">Computer Name:</FieldLabel>
              <Input id="field-demo-name" placeholder="Studio Computer" />
              <FieldDescription>Other people see this name on the network.</FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator>Options</FieldSeparator>

        <FieldSet>
          <FieldLegend variant="label">Start Up</FieldLegend>
          <Field orientation="horizontal">
            <Checkbox id="field-demo-sharing" defaultChecked />
            <FieldContent>
              <FieldLabel htmlFor="field-demo-sharing">File Sharing</FieldLabel>
              <FieldDescription>Let others use folders on this computer.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" data-disabled="true">
            <Switch id="field-demo-program" disabled />
            <FieldLabel htmlFor="field-demo-program">Program Linking (unavailable)</FieldLabel>
          </Field>
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label">Memory</FieldLegend>
          <RadioGroup defaultValue="normal" className="grid gap-2 sm:grid-cols-2">
            <FieldLabel htmlFor="field-demo-normal">
              <Field orientation="horizontal">
                <RadioGroupItem
                  value="normal"
                  id="field-demo-normal"
                  aria-labelledby="field-demo-normal-title"
                  aria-describedby="field-demo-normal-description"
                />
                <FieldContent>
                  <FieldTitle id="field-demo-normal-title">Normal</FieldTitle>
                  <FieldDescription id="field-demo-normal-description">Uses the built-in memory.</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
            <FieldLabel htmlFor="field-demo-virtual">
              <Field orientation="horizontal">
                <RadioGroupItem
                  value="virtual"
                  id="field-demo-virtual"
                  aria-labelledby="field-demo-virtual-title"
                  aria-describedby="field-demo-virtual-description"
                />
                <FieldContent>
                  <FieldTitle id="field-demo-virtual-title">Virtual</FieldTitle>
                  <FieldDescription id="field-demo-virtual-description">Borrows space on the disk.</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
          </RadioGroup>
        </FieldSet>
      </FieldGroup>
    </div>
  )
}
