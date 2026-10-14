import React from 'react';
import {
  ColorField as AriaColorField,
  Input,
  type ColorFieldProps as AriaColorFieldProps,
  type ValidationResult
} from 'react-aria-components/ColorField';
import {tv} from 'tailwind-variants';
import { cn } from 'st/utils/utils';
// import { FocusRing } from 'react-aria';

export const fieldBorderStyles = tv({
  base: 'transition',
  variants: {
    isFocusWithin: {
      false:
        'border-border-default hover:border-border-strong forced-colors:border-[ButtonBorder]',
      true: 'border-border-brand forced-colors:border-[Highlight]'
    },
    isInvalid: {
      true: 'border-border-error forced-colors:border-[Mark]'
    },
    isDisabled: {
      true: 'border-border-subtle forced-colors:border-[GrayText]'
    }
  }
});
const inputStyles = tv({
  // extend: FocusRing,
  base: 'border-1 rounded-lg min-h-9 font-sans text-sm py-0 px-3 box-border transition [-webkit-tap-highlight-color:transparent]',
  variants: {
    isFocused: fieldBorderStyles.variants.isFocusWithin,
    isInvalid: fieldBorderStyles.variants.isInvalid,
    isDisabled: fieldBorderStyles.variants.isDisabled
  }
});

export interface ColorFieldProps extends AriaColorFieldProps {
  label?: string;
  description?: string;
  errorMessage?: string | ((validation: ValidationResult) => string);
}

export function ColorField({
  // label, 
  // description
  // , errorMessage,
   ...props}: ColorFieldProps) {
  return (
    <AriaColorField
      {...props}
      className={cn(props.className, 'flex flex-col gap-1 font-sans')}>
      <Input className={inputStyles} />
    </AriaColorField>
  );
}
