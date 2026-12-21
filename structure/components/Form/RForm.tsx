import React from "react";
import {
  FormProvider,
  UseFormReturn,
  FieldValues,
  SubmitErrorHandler,
} from "react-hook-form";
import { useToast } from "st/hooks/useToast";

const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const focusFirstError = (form: HTMLFormElement | null) => {
  if (!form) return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const error = form.querySelector<HTMLElement>(".field-frame-error");
      if (!error) return;
      const frame = error.closest<HTMLElement>(".field-frame") ?? error;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      frame.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "auto" : "smooth",
      });
      frame
        .querySelector<HTMLElement>(FOCUSABLE)
        ?.focus({ preventScroll: true });
    }),
  );
};

interface RFormProps<TFieldValues extends FieldValues = FieldValues> {
  methods: UseFormReturn<TFieldValues>;
  children: React.ReactNode;
  onSubmit: (data: TFieldValues) => void;
  className?: string;
  showToastError?: boolean;
}

const RForm = <TFieldValues extends FieldValues = FieldValues>({
  methods,
  children,
  onSubmit,
  className,
  showToastError,
}: RFormProps<TFieldValues>) => {
  const { showToast } = useToast();

  const handleError: SubmitErrorHandler<TFieldValues> = (errors) => {
    if (!showToastError) return;

    const firstError = Object.values(errors)[0];

    if (firstError?.message)
      showToast({
        content: firstError.message as string,
        type: "error",
      });
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => {
          const form = e.currentTarget;
          return methods.handleSubmit(onSubmit, (errors) => {
            focusFirstError(form);
            handleError(errors);
          })(e);
        }}
        className={className}
      >
        {children}
      </form>
    </FormProvider>
  );
};

export default RForm;
