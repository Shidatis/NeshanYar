"use client";
import { IconClose } from "icons";
import Image from "next/image";
import { Pressable } from "react-aria";
import { useForm, useWatch } from "react-hook-form";
import FormAccordion from "st/components/Accordion/FormAccordion";
import BackButton from "st/components/BackButton";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import FileUploadProvider from "st/components/Form/FileUpload/FileUploadProvider";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import RichTextEditor from "st/components/Form/RTE/RichTextEditor";
import TagInput from "st/components/Form/TagInput";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { AllTab } from "st/constants/tabular";
import { validators } from "st/constants/validators";

const AdminEditBlog = () => {
  const methods = useForm();

  // TODO: Connect TO Api & CreateForm

  const handleSubmit = () => {};

  const handleImageSelect = (imageUrl: string) => {
    methods.setValue("featuredImage", imageUrl);
  };

  const handleImageDelete = () => {
    methods.setValue("featuredImage", null);
  };

  const selectedImage = useWatch({
    control: methods.control,
    name: "featuredImage",
  });

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-16x flex flex-col md:py-0"
    >
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-10  w-full shadow-sm sm:hidden ">
        <Button className="w-full">انتشار مقاله</Button>
      </div>
      <div className="gap-16x pt-16x  px-16x flex flex-col justify-between sm:flex-row ">
        <div className="gap-8x flex flex-col">
          <h5 className="heading-b5">افزودن مقاله</h5>
          <p className="body-base">
            محتوای مقاله، اطلاعات انتشار و تنظیمات سئو را مدیریت کنید
          </p>
        </div>
        <BackButton fallbackHref={AllTab.adminBlog.link} />
      </div>

      <div className="gap-16x  px-16x flex flex-col xl:flex-row ">
        <div className="gap-16x flex grow flex-col">
          <FormAccordion
            defaultOpen
            title="مشخصات پایه"
            childrenClassName="gap-16x flex flex-col"
            variant="admin"
          >
            <RField
              name="title"
              label="عنوان مقاله"
              Component={TextInput}
              placeholder="عنوان مقاله را وارد کنید"
            />
            <RField
              name="description"
              label="توضیح کوتاه"
              Component={TextAreaInput}
              placeholder="توضیح کوتاه برای کارت مقاله‌ها"
            />
          </FormAccordion>
          <FormAccordion
            defaultOpen
            title="تنظیمات سئو"
            childrenClassName="gap-16x grid"
            variant="admin"
          >
            <RField
              name="seoTitle"
              label="عنوان سئو"
              Component={TextInput}
              placeholder="عنوان سئو را وارد کنید"
            />
            <RField
              name="seoDescription"
              label="توضیحات متا"
              placeholder="توضیح کوتاه برای نمایش در موتورهای جستجو"
              Component={TextAreaInput}
            />
            <RField
              name="slug"
              label="نامک"
              Component={TextInput}
              placeholder="نام انگلیسی مقاله را وارد کنید"
            />
          </FormAccordion>
          <FormAccordion defaultOpen title="توضیحات مقاله" variant="admin">
            <RField
              name="content"
              placeholder="متن اصلی مقاله را وارد کنید..."
              Component={RichTextEditor}
              validate={validators.required}
            />
          </FormAccordion>
        </div>
        {/* TODO: Make Sticky */}
        <div className="gap-16x sticky top-0 flex w-full  shrink-0 flex-col-reverse sm:flex-col xl:w-[400px]">
          <div className="rounded-12r p-24x gap-16x bg-surface-default grid">
            <h6 className="pb-4x border-border-subtle heading-b6 border-b">
              تنظیمات انتشار
            </h6>
            <div className="gap-16x flex flex-col">
              <RField name="status" label="وضعیت انتشار" Component={Combobox} />
              <RField
                name="publishDate"
                label="زمان‌بندی انتشار ( در صورت نیاز )"
                Component={CustomDatePicker}
              />
            </div>
            <Button className="hidden sm:block">انتشار مقاله</Button>
          </div>
          <div className="rounded-12r p-24x gap-16x bg-surface-default grid">
            <h6 className="pb-4x border-border-subtle heading-b6 border-b">
              دسته‌بندی
            </h6>
            <div className="gap-16x flex flex-col">
              <RField
                name="category"
                label="دسته‌بندی مقاله"
                Component={Combobox}
              />
              <RField name="keywords" label="برچسب‌ها" Component={TagInput} />
            </div>
          </div>

          <div className="rounded-12r p-24x gap-16x bg-surface-default grid">
            <h6 className="pb-4x border-border-subtle heading-b6 border-b">
              تصویر شاخص
            </h6>
            <FileUploadProvider
              onSelect={handleImageSelect}
              restType="blog"
              useDropZone
              acceptedFileTypes={["image/*"]}
            >
              {({ isUploading }) => (
                <>
                  {selectedImage ? (
                    <Pressable>
                      <div className="group relative h-[100px] w-full">
                        <Image
                          src={selectedImage}
                          alt="featuredImage"
                          className="rounded-8r h-[100px] w-full cursor-pointer object-cover"
                          fill
                        />
                        <div className="rounded-8r gap-8x absolute inset-0 hidden items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 lg:flex ">
                          <Button
                            onClickCapture={(e) => {
                              e.stopPropagation();
                              handleImageDelete();
                            }}
                            size="sm"
                            color="error"
                            iconLeft={<IconClose />}
                          />
                        </div>
                      </div>
                    </Pressable>
                  ) : (
                    <Pressable>
                      <div className="border-border-brandSubtle rounded-8r bg-surface-brandSubtle flex h-[100px] items-center justify-center border border-dashed">
                        <span className="body-base text-font-default">
                          {isUploading
                            ? "در حال آپلود..."
                            : "برای بارگذاری تصویر کلیک کنید"}
                        </span>
                      </div>
                    </Pressable>
                  )}
                </>
              )}
            </FileUploadProvider>
            <RField
              name="altImage"
              Component={TextInput}
              label="متن جایگزین تصویر"
              placeholder="مثال: ساخت تابلو"
              description="ترجیحا کلمه کلیدی مقاله را برای متن جایگزین تصویر انتخاب کنید."
              descriptionClassName="text-font-accent"
              hasSub
            />
          </div>
        </div>
      </div>
    </RForm>
  );
};

export default AdminEditBlog;
