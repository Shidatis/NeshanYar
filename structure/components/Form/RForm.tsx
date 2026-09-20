import React from "react";
import {
  FormProvider,
  UseFormReturn,
  FieldValues,
  SubmitErrorHandler,
} from "react-hook-form";
import { useToast } from "st/hooks/useToast";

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
        onSubmit={methods.handleSubmit(onSubmit, handleError)}
        className={className}
      >
        {children}
      </form>
    </FormProvider>
  );
};

export default RForm;
