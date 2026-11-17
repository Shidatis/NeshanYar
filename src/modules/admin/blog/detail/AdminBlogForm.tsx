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
import {
  IBlogDto,
  IBlogForm,
  IBlogStatus,
  BlogStatusCombo,
  BlogStatus,
} from "../blog.meta";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";
import ComboboxData from "st/components/Form/ComboboxData";
import LoadingSpinner from "st/components/LoadingSpinner";
import { multiplyValidator } from "st/utils/utils";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Checkbox from "st/components/Form/Checkbox";

const AdminBlogForm = ({ id }: { id: string }) => {
  const { push } = useRouter();

  const isEdit = !!id;

  const { data, isSuccess } = useApiQuery<any>({
    url: GetApi.adminBlogDetail.url(id),
    queryKey: GetApi.adminBlogDetail.key(id),
    queryOptions: {
      enabled: isEdit,
    },
    onError: () => {
      push(AllTab.adminBlog.link);
    },
  });

  const methods = useForm<IBlogForm>({
    defaultValues: {
      status: BlogStatusCombo[0],
    },
  });

  const { mutate, isPending } = useApiMutation({
    url: isEdit ? SendApi.adminEditOrDeleteBlog(id) : SendApi.adminCreateBlog,
    method: isEdit ? "PATCH" : "POST",
    onSuccess: () => {
      push(AllTab.adminBlog.link);
    },
    invalidateQueries: [
      GetApi.adminBlogs.key,
      GetApi.adminBlogDetail.key(id),
      GetApi.adminBlogCategories.key,
    ],
  });

  const handleSubmit = (values: IBlogForm) => {
    const BlogDTO: IBlogDto = {
      title: values?.title,
      shortDescription: values?.shortDescription,
      seoTitle: values?.seoTitle,
      metaDescription: values?.metaDescription,
      slug: values?.slug,
      content: values?.content,
      status: values?.status?.id as IBlogStatus,
      scheduledAt: values?.scheduledAt,
      categoryId: String(values?.category?.id),
      tags: values?.tags,
      featuredImageUrl: values?.featuredImageUrl,
      imageAlt: values?.imageAlt,
      isFeatured: values?.isFeatured,
    };
    mutate(BlogDTO);
  };

  const handleImageSelect = (imageUrl: string) => {
    methods.setValue("featuredImageUrl", imageUrl);
  };

  const handleImageDelete = () => {
    methods.setValue("featuredImageUrl", null);
  };

  const selectedImage = useWatch({
    control: methods.control,
    name: "featuredImageUrl",
  });

  useEffect(() => {
    if (!isSuccess) return;
    const blogData = data?.data;
    methods.reset({
      title: blogData?.title,
      shortDescription: blogData?.shortDescription,
      seoTitle: blogData?.seoTitle,
      metaDescription: blogData?.metaDescription,
      slug: blogData?.slug,
      content: blogData?.content,
      status: {
        id: blogData?.status,
        label: BlogStatus[blogData?.status],
      },
      scheduledAt: blogData?.scheduledAt,
      category: blogData?.category?.id
        ? {
            id: blogData?.category?.id,
            label: blogData?.category?.title,
          }
        : null,
      tags: blogData?.tags,
      featuredImageUrl: blogData?.featuredImageUrl,
      imageAlt: blogData?.imageAlt,
      isFeatured: blogData?.isFeatured,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess]);

  if (isEdit && !isSuccess) return <LoadingSpinner />;

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-16x flex flex-col md:py-0"
    >
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-10  w-full shadow-sm sm:hidden ">
        <Button className="w-full" isPending={isPending} type="submit">
          انتشار مقاله
        </Button>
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
              maxLength={120}
              validate={validators.required}
            />
            <RField
              name="shortDescription"
              label="توضیح کوتاه"
              Component={TextAreaInput}
              placeholder="توضیح کوتاه برای کارت مقاله‌ها"
              maxLength={300}
              validate={validators.required}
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
              maxLength={60}
              validate={validators.required}
            />
            <RField
              name="metaDescription"
              label="توضیحات متا"
              placeholder="توضیح کوتاه برای نمایش در موتورهای جستجو"
              Component={TextAreaInput}
              maxLength={160}
              validate={validators.required}
            />
            <RField
              name="slug"
              label="نامک"
              Component={TextInput}
              placeholder="مثال: business-management"
              maxLength={100}
              validate={multiplyValidator([
                validators.required,
                validators.slug,
              ])}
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
        <div className="gap-16x xl:top-16x flex w-full shrink-0 flex-col-reverse sm:flex-col xl:sticky xl:h-fit xl:w-[400px] xl:self-start">
          <div className="rounded-12r p-24x gap-16x bg-surface-default grid">
            <h6 className="pb-4x border-border-subtle heading-b6 border-b">
              تنظیمات انتشار
            </h6>
            <div className="gap-16x flex flex-col">
              <RField
                name="status"
                label="وضعیت انتشار"
                Component={Combobox}
                items={BlogStatusCombo}
                hasClear={false}
              />
              <RField
                name="scheduledAt"
                label="زمان‌بندی انتشار ( در صورت نیاز )"
                Component={CustomDatePicker}
              />
            </div>
            <Button
              className="hidden sm:block"
              type="submit"
              isPending={isPending}
            >
              انتشار مقاله
            </Button>
          </div>
          <div className="rounded-12r p-24x gap-16x bg-surface-default grid">
            <h6 className="pb-4x border-border-subtle heading-b6 border-b">
              دسته‌بندی
            </h6>
            <div className="gap-16x flex flex-col">
              <ComboboxData
                url={GetApi.adminBlogCategories.url}
                queryKey={GetApi.adminBlogCategories.key}
                datakey="data"
                label="title"
              >
                <RField
                  name="category"
                  label="دسته‌بندی مقاله"
                  Component={Combobox}
                  validate={validators.required}
                />
              </ComboboxData>
              <RField name="tags" label="برچسب‌ها" Component={TagInput} />
              <RField
                name="isFeatured"
                label="مقاله منتخب"
                Component={Checkbox}
                description="با انتخاب این گزینه این مقاله به عنوان مقاله منتخب در سایت نمایش داده می‌شود."
              />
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
              name="imageAlt"
              Component={TextInput}
              label="متن جایگزین تصویر"
              placeholder="مثال: ساخت تابلو"
              maxLength={120}
              description="ترجیحا کلمه کلیدی مقاله را برای متن جایگزین تصویر انتخاب کنید."
              descriptionClassName="text-font-accent"
              validate={validators.maxChar(120)}
              hasSub
            />
          </div>
        </div>
      </div>
    </RForm>
  );
};

export default AdminBlogForm;
