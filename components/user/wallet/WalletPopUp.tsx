"use client";
import {
  AlertDialog,
  AlertDialogPopup,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/animate-ui/components/base/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { formatCurrency } from "@/lib/helpers/help";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { ChevronLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

const confirmPinSchema = z.object({
  pin: z
    .string()
    .regex(/^\d{4}$/, "PIN must be exactly 4 digits"),
});

type ConfirmPinInput = z.infer<typeof confirmPinSchema>;

interface WalletPopupProps {
  amount: number;
  walletBalance: number;
  disabled?: boolean;
  OnPay: (pin: string) => Promise<boolean | void> | boolean | void;
}

const WalletPopup = ({
  amount,
  walletBalance,
  disabled,
  OnPay,
}: WalletPopupProps) => {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit, reset } = useForm<ConfirmPinInput>({
    resolver: zodResolver(confirmPinSchema),
    defaultValues: {
      pin: "",
    },
  });

  const balanceAfter = walletBalance - amount;

  async function onSubmit(data: ConfirmPinInput) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const result = await OnPay(data.pin);
      if (result !== false) {
        reset();
        setOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        disabled={disabled}
        className={`${buttonVariants({
          size: "full",
        })} rounded-[999px]! text-white max-sm:p-2 basis-1/2`}
      >
        Pay {formatCurrency(amount)}
      </AlertDialogTrigger>

      <AlertDialogPopup className="z-2000">
        <AlertDialogHeader className="mb-0!">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Back to order details"
              className="flex size-7 items-center justify-center rounded-full bg-neutra-500 md:size-10"
            >
              <ChevronLeft size={16} />
            </button>
            <AlertDialogTitle className="text-[30px] text-black">
              Confirm Payment
            </AlertDialogTitle>
          </div>

          <AlertDialogDescription className="text-sm text-neutra-800 ">
            Pay with wallet
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="text-center">
          <h1 className="text-3xl font-semibold">{formatCurrency(amount)}</h1>
          <p className="text-sm text-neutra-800">
            Balance after payment:{" "}
            {balanceAfter >= 0
              ? formatCurrency(balanceAfter)
              : `-${formatCurrency(Math.abs(balanceAfter))}`}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            control={control}
            name="pin"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <InputOTP
                  type="password"
                  maxLength={4}
                  pattern={REGEXP_ONLY_DIGITS}
                  {...field}
                  containerClassName="justify-center "
                >
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={0}
                      type="password"
                      className="h-12 w-12 text-2xl"
                    />
                  </InputOTPGroup>
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={1}
                      type="password"
                      className="h-12 w-12 text-2xl"
                    />
                  </InputOTPGroup>
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={2}
                      type="password"
                      className="h-12 w-12 text-2xl"
                    />
                  </InputOTPGroup>
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={3}
                      type="password"
                      className="h-12 w-12 text-2xl"
                    />
                  </InputOTPGroup>
                </InputOTP>
                {fieldState.invalid && fieldState.error && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <AlertDialogFooter>
            <Button
              type="submit"
              size={"full"}
              disabled={submitting}
              className="text-white mt-5"
            >
              {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Confirm {formatCurrency(amount)}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogPopup>
    </AlertDialog>
  );
};

export default WalletPopup;
