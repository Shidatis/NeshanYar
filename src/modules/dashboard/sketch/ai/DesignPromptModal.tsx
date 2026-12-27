"use client";

import { useQueryClient } from "@tanstack/react-query";
import DesignPreview from "./DesignPreview";
import { useEffect, useRef, useState } from "react";
import { useToast } from "st/hooks/useToast";
import { designUpdate, generateSign, type DesignTurn } from "./generateSign";
import { ColorSwatch } from "react-aria-components";
import ModalHeader from "@/components/modals/ModalHeader";
import { COLORS } from "@/constants/constants";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import NumberInput from "st/components/Form/NumberInput";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Stepper from "st/components/stepper/Stepper";
import { GetApi } from "st/constants/api";
import {
  useModalController,
  useModalRef,
  type ModalRefType,
} from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { validators } from "st/constants/validators";
import { cn } from "st/utils/utils";
import type { SketchSession } from "../application/editor/SketchSession";
import { fromDocumentUnit } from "../domain/documents";
import DesignHistoryModal from "./DesignHistoryModal";
import {
  readAiDesignQuota,
  type AiDesignQuotaResponse,
} from "./aiDesign.types";
import { IconHistory } from "icons";

const STEPS = [
  { id: "size", label: "ابعاد تابلو", description: "" },
  { id: "business", label: "کسب‌وکار", description: "" },
  { id: "look", label: "لوگو", description: "" },
  { id: "preview", label: "پیش‌نمایش", description: "" },
];

const TEXT_LIMIT = 1000;
const LOGO_LIMIT = 500;

type StepIndex = 1 | 2 | 3 | 4;

function pageSizeCm(session: SketchSession) {
  const document = session.documentStore.getState().getDocument();
  return {
    width: String(
      Number(fromDocumentUnit(document.page.width, "cm").toFixed(6)),
    ),
    height: String(
      Number(fromDocumentUnit(document.page.height, "cm").toFixed(6)),
    ),
  };
}

function parseSize(value: string) {
  const size = Number(value);
  return Number.isFinite(size) && size > 0 ? size : null;
}

function previewTextColor(color: string) {
  const hex = color.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((part) => `${part}${part}`)
          .join("")
      : hex;
  const channel = (start: number) =>
    Number.parseInt(full.slice(start, start + 2), 16) / 255;
  const luminance =
    0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.179 ? "#151714" : "#fff";
}

function SizePreview({
  width,
  height,
  color,
  textColor,
}: {
  width: number | null;
  height: number | null;
  color: string | null;
  textColor: string | null;
}) {
  const ratio = width && height ? width / height : 1;
  const max = 160;
  const boxWidth = ratio >= 1 ? max : Math.max(48, max * ratio);
  const boxHeight = ratio >= 1 ? Math.max(48, max / ratio) : max;

  return (
    <div className="bg-surface-subtle rounded-12r flex min-h-[180px] items-center justify-center">
      <div
        className={cn(
          "body-base rounded-8r px-8x flex items-center justify-center text-center",
          !color && "bg-surface-accentMuted text-font-accent",
        )}
        style={{
          width: boxWidth,
          height: boxHeight,
          backgroundColor:
            color ?? (textColor ? previewTextColor(textColor) : undefined),
          color: textColor ?? (color ? previewTextColor(color) : undefined),
        }}
      >
        {width && height ? (
          <span dir="ltr">
            {width} × {height}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function DesignPromptModal({
  ref,
  session,
}: {
  ref: ModalRefType;
  session: SketchSession;
}) {
  const [step, setStep] = useState<StepIndex>(1);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessNote, setBusinessNote] = useState("");
  const [useLocalOpenAI, setUseLocalOpenAI] = useState(false);
  const localAvailable =
    process.env.NODE_ENV === "development" &&
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const [chooseColor, setChooseColor] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [chooseTextColor, setChooseTextColor] = useState(false);
  const [textColor, setTextColor] = useState<string | null>(null);
  const [designLogo, setDesignLogo] = useState(false);
  const [logoNote, setLogoNote] = useState("");
  const [generatedSvg, setGeneratedSvg] = useState<string | null>(null);
  const [previous, setPrevious] = useState<DesignTurn | null>(null);
  const [revision, setRevision] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const historyRef = useModalRef();
  const active = useRef<AbortController | null>(null);
  const [pending, setPending] = useState(false);

  const cancel = () => {
    active.current?.abort();
    active.current = null;
    setPending(false);
  };

  useEffect(() => () => active.current?.abort(), []);

  const resetFromCanvas = () => {
    cancel();
    const size = pageSizeCm(session);
    setStep(1);
    setWidth(size.width);
    setHeight(size.height);
    setBusinessName("");
    setBusinessNote("");
    setChooseColor(false);
    setSelectedColor(null);
    setChooseTextColor(false);
    setTextColor(null);
    setDesignLogo(false);
    setLogoNote("");
    setGeneratedSvg(null);
    setPrevious(null);
    setRevision("");
    setShowErrors(false);
  };

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: resetFromCanvas,
  });
  const { data: quotaResponse } = useApiQuery<AiDesignQuotaResponse>({
    url: GetApi.aiQuota.url,
    queryKey: GetApi.aiQuota.key,
    queryOptions: { enabled: isOpen && !useLocalOpenAI },
  });
  const quota = readAiDesignQuota(quotaResponse);

  const widthValue = parseSize(width);
  const heightValue = parseSize(height);
  const stepIsValid =
    step === 1
      ? widthValue !== null &&
        heightValue !== null &&
        (!chooseColor || !validators.required(selectedColor)) &&
        (!chooseTextColor || !validators.required(textColor))
      : step === 2
        ? !validators.required(businessName.trim()) &&
          !validators.required(businessNote.trim())
        : step === 3
          ? !designLogo || !validators.required(logoNote.trim())
          : true;

  const changeProvider = (local: boolean) => {
    if (local === useLocalOpenAI) return;
    setUseLocalOpenAI(local);
    setPrevious(null);
    setRevision("");
    setGeneratedSvg(null);
  };

  const changeOpen = (open: boolean) => {
    if (!open) {
      cancel();
      historyRef.current.close();
    }
    setIsOpen(open);
  };

  const run = async (action: "generate" | "transfer") => {
    if (active.current || !widthValue || !heightValue) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    try {
      if (action === "generate") {
        let next: DesignTurn | null = null;
        const input = {
          widthCm: widthValue,
          heightCm: heightValue,
          businessName,
          businessNote,
          textColor: chooseTextColor ? textColor : null,
          primaryColor: chooseColor ? selectedColor : null,
          logoDescription: designLogo ? logoNote : null,
        };
        if (previous && !designUpdate(input, previous, revision)) {
          setStep(4);
          return;
        }
        const svg = await generateSign(
          input,
          controller.signal,
          (count) =>
            showToast({
              type: "info",
              content: `خودتقاطع ${count} شکل اصلاح شد. قبل از انتقال، پیش‌نمایش را بررسی کنید.`,
            }),
          useLocalOpenAI,
          {
            previous,
            revision,
            accept: (turn) => {
              next = turn;
            },
          },
        );
        controller.signal.throwIfAborted();
        setPrevious(next);
        setRevision("");
        setGeneratedSvg(svg);
        setStep(4);
        if (!useLocalOpenAI) {
          void queryClient.invalidateQueries({
            queryKey: GetApi.aiDesigns.key,
          });
          void queryClient.invalidateQueries({ queryKey: GetApi.aiQuota.key });
        }
      } else if (generatedSvg) {
        const { importSvgTextIntoSession } =
          await import("../commands/import-svg/importSvgIntoSession");
        controller.signal.throwIfAborted();
        await importSvgTextIntoSession(
          session,
          generatedSvg,
          "طرح دستیار.svg",
          "replace",
          controller.signal,
          "assistant",
        );
        if (!controller.signal.aborted) setIsOpen(false);
      }
    } catch (error) {
      if (!controller.signal.aborted)
        showToast({
          type: "error",
          content:
            error instanceof Error ? error.message : "عملیات ناموفق بود.",
          hasClose: true,
          hasCopy: true,
        });
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  };

  const goNext = () => {
    if (step === 4) return;
    if (!stepIsValid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    if (step === 3) return void run("generate");
    setStep((current) => (current + 1) as StepIndex);
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={changeOpen}
        modalName="دستیار هوش مصنوعی"
        desktopModalClassName="w-[640px] max-w-[92vw]"
      >
        <div className="gap-16x flex flex-col">
          <ModalHeader
            title={
              <>
                دستیار هوش مصنوعی
                <Badge color="warning" variant="filled" size="sm">
                  آزمایشی
                </Badge>
              </>
            }
            description={
              useLocalOpenAI
                ? "تولید با کلید محلی، بدون ثبت در تاریخچه و سهمیه نشان‌یار"
                : quota
                  ? `توکن‌های مصرف شده : ${quota.used} از ${quota.limit} توکن`
                  : "از مشخصات تابلو تا طرح قابل ویرایش"
            }
            onOpenChange={changeOpen}
            action={
              <Button
                size="md"
                variant="outlined"
                color="primary"
                onPress={() => historyRef.current.open()}
                iconLeft={<IconHistory width={24} height={24} color="" />}
              >
                تاریخچه طرح
              </Button>
            }
          />

          <p className="bg-surface-brandSubtle text-font-brand body-base rounded-8r p-12x">
            این نسخه اولیه و آزمایشی است و در نسخه‌های بعدی به‌روزرسانی می‌شود.
          </p>

          <Stepper currentStep={step} steps={STEPS} />

          <div inert={pending} aria-busy={pending}>
            {process.env.NODE_ENV === "development" && step < 4 && (
              <div className="mb-16x gap-8x flex flex-col">
                <div
                  role="group"
                  aria-label="انتخاب API طراحی"
                  className="gap-8x grid grid-cols-2"
                >
                  <Button
                    type="button"
                    size="md"
                    color="primary"
                    variant={useLocalOpenAI ? "outlined" : undefined}
                    aria-pressed={!useLocalOpenAI}
                    isDisabled={pending}
                    onPress={() => changeProvider(false)}
                  >
                    بک‌اند نشان‌یار
                  </Button>
                  <Button
                    type="button"
                    size="md"
                    color="primary"
                    variant={useLocalOpenAI ? undefined : "outlined"}
                    aria-pressed={useLocalOpenAI}
                    isDisabled={pending || !localAvailable}
                    onPress={() => changeProvider(true)}
                  >
                    OpenAI محلی
                  </Button>
                </div>
                {!localAvailable && (
                  <p className="caption-sm text-font-neutral">
                    برای استفاده از کلید محلی، صفحه را روی localhost باز کنید.
                  </p>
                )}
              </div>
            )}
            <StepBody
              step={step}
              width={width}
              height={height}
              widthValue={widthValue}
              heightValue={heightValue}
              businessName={businessName}
              businessNote={businessNote}
              chooseColor={chooseColor}
              selectedColor={selectedColor}
              chooseTextColor={chooseTextColor}
              textColor={textColor}
              onChooseTextColor={setChooseTextColor}
              onTextColor={setTextColor}
              designLogo={designLogo}
              logoNote={logoNote}
              generatedSvg={generatedSvg}
              showErrors={showErrors}
              onWidth={setWidth}
              onHeight={setHeight}
              onBusinessName={setBusinessName}
              onBusinessNote={setBusinessNote}
              onChooseColor={setChooseColor}
              onSelectedColor={setSelectedColor}
              onDesignLogo={setDesignLogo}
              onLogoNote={setLogoNote}
            />
            {step === 4 && previous && (
              <TextAreaInput
                label="تغییرات طرح قبلی"
                placeholder="لوگو رو کوچک‌تر کن، نوشته رو کشیده‌تر کن و رنگ زمینه رو تیره‌تر کن."
                rows={2}
                value={revision}
                onChange={(value) => setRevision(value ?? "")}
              />
            )}
          </div>
          <div className="border-border-subtle pt-12x gap-12x flex flex-col border-t border-dashed sm:flex-row sm:items-center sm:justify-between">
            <p className="body-base text-font-neutral">مرحله {step} از 4</p>
            {pending ? (
              <div className="gap-8x flex items-center">
                <span role="status" className="body-base animate-pulse">
                  در حال پردازش…
                </span>
                <Button variant="outlined" onPress={cancel}>
                  لغو
                </Button>
              </div>
            ) : step < 4 ? (
              <div className="gap-8x flex">
                {step > 1 && (
                  <Button
                    variant="outlined"
                    onPress={() => {
                      setShowErrors(false);
                      setStep(step === 3 ? 2 : 1);
                    }}
                  >
                    قبلی
                  </Button>
                )}
                <Button className="w-full sm:w-fit" onPress={goNext}>
                  {step === 3
                    ? previous
                      ? "ادامه به پیش‌نمایش"
                      : "تولید طرح"
                    : "ادامه"}
                </Button>
              </div>
            ) : (
              <div className="gap-8x flex w-full flex-col sm:w-auto sm:flex-row">
                {previous && (
                  <Button
                    variant="outlined"
                    isDisabled={!revision.trim()}
                    onPress={() => void run("generate")}
                  >
                    اعمال تغییرات
                  </Button>
                )}
                <Button
                  variant="outlined"
                  className="order-2 w-full sm:order-1 sm:w-fit"
                  onPress={() => setStep(3)}
                >
                  {previous ? "ویرایش مشخصات" : "طراحی دوباره"}
                </Button>
                <Button
                  className="order-1 w-full sm:order-2 sm:w-fit"
                  onPress={() => void run("transfer")}
                >
                  انتقال به بوم
                </Button>
              </div>
            )}
          </div>
        </div>
      </ResponsiveModal>
      <DesignHistoryModal
        ref={historyRef}
        session={session}
        onUsed={() => {
          historyRef.current.close();
          setIsOpen(false);
        }}
      />
    </>
  );
}

function StepBody({
  step,
  width,
  height,
  widthValue,
  heightValue,
  businessName,
  businessNote,
  chooseColor,
  selectedColor,
  chooseTextColor,
  textColor,
  onChooseTextColor,
  onTextColor,
  designLogo,
  logoNote,
  generatedSvg,
  showErrors,
  onWidth,
  onHeight,
  onBusinessName,
  onBusinessNote,
  onChooseColor,
  onSelectedColor,
  onDesignLogo,
  onLogoNote,
}: {
  step: StepIndex;
  width: string;
  height: string;
  widthValue: number | null;
  heightValue: number | null;
  businessName: string;
  businessNote: string;
  chooseColor: boolean;
  selectedColor: string | null;
  chooseTextColor: boolean;
  textColor: string | null;
  onChooseTextColor: (value: boolean) => void;
  onTextColor: (value: string | null) => void;
  designLogo: boolean;
  logoNote: string;
  generatedSvg: string | null;
  showErrors: boolean;
  onWidth: (value: string) => void;
  onHeight: (value: string) => void;
  onBusinessName: (value: string) => void;
  onBusinessNote: (value: string) => void;
  onChooseColor: (value: boolean) => void;
  onSelectedColor: (value: string | null) => void;
  onDesignLogo: (value: boolean) => void;
  onLogoNote: (value: string) => void;
}) {
  if (step === 1) {
    return (
      <div className="gap-16x flex flex-col">
        <div className="gap-4x flex flex-col">
          <h6 className="heading-b6">تابلو چه ابعادی دارد؟</h6>
          <p className="body-base text-font-neutral">
            ابعاد اولیه از بوم فعلی گرفته شده است. می‌توانید آن‌ها را تغییر
            دهید.
          </p>
        </div>
        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <NumberInput
            label="عرض (سانتی‌متر)"
            placeholder="مثال: 100"
            value={width}
            onChange={(value) => onWidth(value ?? "")}
            decimalLength={6}
            allowNegative={false}
            hasStar
            errorMessage={
              showErrors ? validators.required(widthValue) : undefined
            }
          />
          <NumberInput
            label="ارتفاع (سانتی‌متر)"
            placeholder="مثال: 100"
            value={height}
            onChange={(value) => onHeight(value ?? "")}
            decimalLength={6}
            allowNegative={false}
            hasStar
            errorMessage={
              showErrors ? validators.required(heightValue) : undefined
            }
          />
        </div>
        <SizePreview
          width={widthValue}
          height={heightValue}
          color={chooseColor ? selectedColor : null}
          textColor={chooseTextColor ? textColor : null}
        />
        <ColorOption
          label="زمینه تابلو"
          chooseColor={chooseColor}
          selectedColor={selectedColor}
          onChooseColor={onChooseColor}
          onSelectedColor={onSelectedColor}
          showErrors={showErrors}
        />
        <ColorOption
          label="متن تابلو"
          chooseColor={chooseTextColor}
          selectedColor={textColor}
          onChooseColor={onChooseTextColor}
          onSelectedColor={onTextColor}
          showErrors={showErrors}
        />
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="gap-16x flex flex-col">
        <h6 className="heading-b6">چه نامی روی تابلو نوشته شود؟</h6>
        <TextInput
          label="نام کسب‌وکار"
          placeholder="مثال: کافه ریشه"
          value={businessName}
          onChange={(value) => onBusinessName(value ?? "")}
          hasStar
          errorMessage={
            showErrors ? validators.required(businessName.trim()) : undefined
          }
        />
        <div className="gap-4x flex flex-col">
          <TextAreaInput
            label="توضیح کوتاه در مورد کسب‌وکار"
            placeholder="کافه‌ای با فضای گرم و سنتی، طراحی مینیمال با تایپوگرافی نستعلیق و تأکید روی نام کافه."
            rows={4}
            value={businessNote}
            onChange={(value) =>
              onBusinessNote((value ?? "").slice(0, TEXT_LIMIT))
            }
            hasStar
            errorMessage={
              showErrors ? validators.required(businessNote.trim()) : undefined
            }
          />
          <p className="caption-sm text-font-neutral">
            {businessNote.length} از {TEXT_LIMIT}
          </p>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="gap-12x flex flex-col">
        <div className="gap-4x flex flex-col">
          <h6 className="heading-b6">برای لوگو ترجیحی دارید؟</h6>
          <p className="body-base text-font-neutral">
            این انتخاب اختیاری است. در حالت پیش‌فرض، طرح بدون لوگو است.
          </p>
        </div>

        <div
          className={cn(
            "rounded-12r gap-12x p-16x flex flex-col",
            designLogo
              ? "border-border-brand bg-surface-brandSubtle border"
              : "bg-surface-subtle",
          )}
        >
          <Checkbox
            label="دستیار برای تابلو لوگو طراحی کند"
            value={designLogo}
            onChange={onDesignLogo}
          />
          {designLogo && (
            <div className="gap-4x flex flex-col">
              <TextAreaInput
                label="توضیح لوگوی دلخواه"
                placeholder="ترکیب خلاقانه دانه قهوه و بوته چای، با فرم ساده و مدرن در سمت چپ نوشته."
                rows={4}
                value={logoNote}
                onChange={(value) =>
                  onLogoNote((value ?? "").slice(0, LOGO_LIMIT))
                }
                hasStar
                errorMessage={
                  showErrors ? validators.required(logoNote.trim()) : undefined
                }
              />
              <p className="caption-sm text-font-neutral">
                {logoNote.length} از {LOGO_LIMIT}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="gap-16x flex flex-col">
      <h6 className="heading-b6">پیش‌نمایش طرح تولید شده</h6>
      <div className="bg-surface-subtle rounded-12r p-16x relative flex h-[220px] w-full items-center justify-center overflow-hidden">
        {generatedSvg ? (
          <DesignPreview
            alt="پیش‌نمایش طرح تولید شده"
            svg={generatedSvg}
            className="h-full w-full"
          />
        ) : null}
      </div>
      {widthValue && heightValue && (
        <p className="body-base text-font-neutral">
          عرض {widthValue} × ارتفاع {heightValue} · سانتی‌متر · لایه قابل ویرایش
        </p>
      )}
      <p className="bg-surface-brandSubtle text-font-brand body-base rounded-8r p-12x">
        با انتقال به بوم، طرح جایگزین بوم فعلی می‌شود.
      </p>
    </div>
  );
}

function ColorOption({
  label,
  chooseColor,
  selectedColor,
  onChooseColor,
  onSelectedColor,
  showErrors,
}: {
  label: string;
  chooseColor: boolean;
  selectedColor: string | null;
  onChooseColor: (value: boolean) => void;
  onSelectedColor: (value: string | null) => void;
  showErrors: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-12r gap-12x p-16x flex flex-col",
        chooseColor
          ? "border-border-brand bg-surface-brandSubtle border"
          : "bg-surface-subtle",
      )}
    >
      <Checkbox
        label={`رنگ ${label} را خودم انتخاب می‌کنم`}
        value={chooseColor}
        onChange={(value) => {
          onChooseColor(value);
          if (!value) onSelectedColor(null);
        }}
      />
      {chooseColor && (
        <>
          <div className="gap-8x flex flex-wrap">
            {COLORS.map((color) => {
              const selected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={`انتخاب رنگ ${label} ${color}`}
                  aria-pressed={selected}
                  onClick={() => onSelectedColor(color)}
                  className={cn(
                    "rounded-8r focus-visible:shadow-focus overflow-hidden outline-none",
                    selected && "ring-primary-500 ring-2",
                  )}
                >
                  <ColorSwatch
                    color={color}
                    className="rounded-8r size-8 border-0"
                  />
                </button>
              );
            })}
          </div>
          {selectedColor && (
            <p className="body-base text-font-neutral">
              رنگ {label}: {selectedColor}
            </p>
          )}
          {showErrors && !selectedColor && (
            <p role="alert" className="caption-sm text-font-error">
              {validators.required(selectedColor)}
            </p>
          )}
        </>
      )}
    </div>
  );
}
