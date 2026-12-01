import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"

export default function InputOTPDemo() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="input-otp-demo-code">Serial number:</Label>
        <InputOTP id="input-otp-demo-code" maxLength={6} defaultValue="12">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-otp-demo-pin">PIN (invalid):</Label>
        <InputOTP id="input-otp-demo-pin" maxLength={4} defaultValue="9999" aria-invalid>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-otp-demo-disabled">Disabled:</Label>
        <InputOTP id="input-otp-demo-disabled" maxLength={4} defaultValue="42" disabled>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      </div>
    </div>
  )
}
