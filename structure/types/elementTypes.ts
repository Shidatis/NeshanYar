import { MouseEvent, PropsWithChildren, ReactNode } from "react";
import type { Control } from "react-hook-form";
import {
  ButtonProps as AriaButtonProps,
  LabelProps,
  ModalOverlayProps,
  PressEvent,
  TabProps,
} from "react-aria-components";

type SizeType = "sm" | "md" | "lg" | "auto";
type CardCssVars = {
  "--card-bg": string;
  "--card-bg-hover"?: string;
  "--card-border"?: string;
};
type ButtonVariants = "default" | "outlined" | "admin";
type ButtonColors =
  | "primary"
  | "secondary"
  | "accent"
  | "ghost"
  | "black"
  | "info"
  | "success"
  | "warning"
  | "error";

type ButtonSizes = "sm" | "md" | "lg";

type ButtonShape = "rounded" | "default";
interface IButtonProps extends Omit<AriaButtonProps, "children" | "className"> {
  variant?: ButtonVariants;
  color?: ButtonColors;
  iconOnly?: boolean;
  icon?: React.ReactNode;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  ref?: React.RefObject<HTMLButtonElement>;
  isPending?: boolean;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
  onPress?: (e: PressEvent) => void;
  dataTestId?: string;
  children?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  shape?: ButtonShape;
  size?: ButtonSizes;
  title?: string;
}
interface IButtonLProps extends Omit<
  AriaButtonProps,
  "children" | "className"
> {
  color?: "primary" | "primary-200";
  iconOnly?: boolean;
  icon?: React.ReactNode;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  ref?: React.RefObject<HTMLButtonElement>;
  isPending?: boolean;
  isDisabled?: boolean;
  onPress?: (e: PressEvent) => void;
  dataTestId?: string;
  children?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
}
interface IModalProps extends Omit<ModalOverlayProps, "className"> {
  /**
   * Optional className applied specifically to the Dialog layer.
   *
   * The Dialog is the inner element that contains the actual modal content.
   * Use this prop for styling internal layout, padding, scroll behavior, etc.
   *
   * Example:
   * ```ts
   * dialogClassName="p-6 flex flex-col gap-4"
   * ```
   */
  dialogClassName?: string;

  /**
   * Optional className applied specifically to the Modal container.
   *
   * The Modal layer defines the size, max-width, max-height, border radius, shadow, etc.
   * Use this prop for controlling width, height, or outer styling of the modal box.
   *
   * Example:
   * ```ts
   * modalClassName="w-full max-w-[90vw] max-h-[90vh] rounded-xl"
   * ```
   */
  modalClassName?: string;

  /**
   * Optional className applied specifically to the ModalOverlay.
   *
   * The Overlay is the backdrop behind the modal (full screen usually),
   * responsible for background color, opacity, and positioning.
   *
   * Example:
   * ```ts
   * overlayClassName="bg-black/60 flex items-center justify-center"
   * ```
   */
  overlayClassName?: string;

  modalName?: string;
  /**
   * uniqe name for Modal
   * */
}

type KpiCardColor =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "white";
interface IKpiCardProps {
  className?: string;
  color?: KpiCardColor;
  title: string;
  value?: number | string;
  valueText?: string;
  icon?: React.ReactNode;
  cssVars?: CardCssVars;
  onPress?: (e: PressEvent) => void;
  iconLocation?: "title" | "value";
  variant?: "default" | "outlined" | "shadow";
  description?: string;
  descriptionClassName?: string;
  valueClassName?: string;
}

type StatusColor =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "error";
type StatusVariants = "filled" | "outlined";
type StatusLayout = "label" | "labelIcon" | "labelIconCaption";
interface IStatusProps {
  className?: string;
  color: StatusColor;
  layout: StatusLayout;
  variant: StatusVariants;
  label: string;
  icon?: React.ReactNode;
  caption?: string;
}
type TabVariants =
  "filled" | "underlined" | "outlined" | "segmented" | "underlineBar";
type TabSizes = "sm" | "lg";
type TabShape = "rounded" | "default";

interface ITabProps extends Omit<TabProps, "children" | "className"> {
  /** متن نمایشی تب (مثلاً "تب ۱") */
  children: React.ReactNode;
  variant?: TabVariants;
  size?: TabSizes;
  shape?: TabShape;
  disabled?: boolean;
  onPress?: (e: PressEvent) => void;
  className?: string;
}

type PillVariants = "filled" | "outlined";
interface IPillProps extends Omit<TabProps, "children" | "className"> {
  /** متن نمایشی تب (مثلاً "تب ۱") */
  children: React.ReactNode;
  variant?: PillVariants;
  size?: TabSizes;
  disabled?: boolean;
  onPress?: (e: PressEvent) => void;
  className?: string;
}

type OtpCellProps = {
  index: number;
  length: number;
  value: string;
  disabled: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  ariaLabel: string;
};

type OtpInputProps = {
  length?: number;
  value?: string; // مثلا "123456"
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  label?: string; // برای دسترسی‌پذیری
  autoFocus?: boolean;
  disabled?: boolean;
  name?: string; // برای فرم‌ها
  innerClassName?: string;
  /** Frame with dashed top border + brand gradient (auth OTP step) */
  framed?: boolean;
  handleResend: VoidFunction;
};

type TagProps = PropsWithChildren<{
  selected?: boolean;
  defaultSelected?: boolean;
  onClick?: () => void;
  onChange?: (selected: boolean) => void;
  isDisabled?: boolean;
  className?: string;
  color?: StatusColor;
  size?: "sm" | "md" | "lg";
  id?: string;
  iconRight?: ReactNode;
  iconLeft?: ReactNode;
  variant?: "fill" | "outline";
  shape?: "rounded" | "default";
}>;

type FieldStateType =
  "default" | "disabled" | "error" | "success" | "withValue";

type DefaultFieldProps = {
  // FieldFrame
  label?: string | React.ReactNode;
  Right?: React.ReactNode;
  Left?: React.ReactNode;
  state?: FieldStateType;
  size?: SizeType;
  groupOnClick?: (e: MouseEvent<HTMLDivElement, globalThis.MouseEvent>) => void;
  groupOnMouseDownCapture?: (e: any) => void;
  fieldFrameClassName?: string;
  groupClassName?: string;
  description?: string | React.ReactNode;
  descriptionClassName?: string;
  errorMessage?: string;
  //
  isDisabled?: boolean;
  isReadOnly?: boolean;
  placeholder?: string;
  className?: string;
  hasSub?: boolean;
  hasStar?: boolean;
  starColor?:
    "primary" | "accent" | "error" | "warning" | "info" | "success" | "default";
  hasClear?: boolean;
  clearValue?: VoidFunction;
};

type IFieldFrameProps = DefaultFieldProps &
  PropsWithChildren & {
    triggerRef?: React.RefObject<HTMLDivElement>;
    RenderGroup?: React.ElementType;
    onLabelClick?: (e: any) => void;
    labelProps?: LabelProps;
    clearValue?: VoidFunction;
    labelClassName?: string;
  };

type RFieldType = DefaultFieldProps & {
  name: string;
  Component: React.ComponentType<any>;
  validate?: (value: any, values: any) => string | undefined;
  control?: Control<any>;
  [key: string]: any;
};

type Params = Record<string, string | string[] | undefined>;
type SearchParams = Record<string, string | string[] | undefined>;
type DefaultPageProps<
  P extends Params = Params,
  S extends SearchParams = SearchParams,
> = {
  params: Promise<P>;
  searchParams: Promise<S>;
};

type IVarient =
  | "primary"
  | "secondary"
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "error";

export type {
  IModalProps,
  SizeType,
  IButtonProps,
  IButtonLProps,
  IKpiCardProps,
  IStatusProps,
  ITabProps,
  IPillProps,
  OtpCellProps,
  OtpInputProps,
  IFieldFrameProps,
  RFieldType,
  DefaultFieldProps,
  FieldStateType,
  StatusColor,
  DefaultPageProps,
  TagProps,
  KpiCardColor,
  IVarient,
};
