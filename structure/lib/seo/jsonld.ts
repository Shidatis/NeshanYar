import { siteConfig } from "./seo-details";

const toAbsoluteUrl = (url: string) =>
  url.startsWith("http") ? url : `${siteConfig.url}${url}`;

const uniqueLabels = (values: (string | number | undefined | null)[]) =>
  Array.from(
    new Set(
      values
        .filter((value) => value !== undefined && value !== null && value !== "")
        .map(String),
    ),
  );

// ---------- Organization ----------
type OrganizationInput = {
  name?: string;
  url?: string;
  logo?: string;
  sameAs?: string[];
  telephone?: string;
  email?: string;
};

export function organizationJsonLd(input: OrganizationInput = {}) {
  const sameAs = Object.values(siteConfig.socials).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name ?? siteConfig.name,
    url: input.url ?? siteConfig.url,
    logo: `${siteConfig.url}${input.logo ?? siteConfig.logo}`,
    sameAs: input.sameAs ?? sameAs,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: input.telephone ?? siteConfig.contact.telephone,
      contactType: "customer service",
      areaServed: "IR",
      availableLanguage: ["Persian"],
    },
    email: input.email ?? siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.region,
      addressCountry: "IR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.address.latitude,
      longitude: siteConfig.address.longitude,
    },
  };
}

// ---------- LocalBusiness ----------
type LocalBusinessInput = {
  address: string;
  city: string;
  region?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  telephone?: string;
  image?: string;
};

export function localBusinessJsonLd(input: LocalBusinessInput) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: siteConfig.name,
    url: siteConfig.url,
    image: `${siteConfig.url}${input.image ?? siteConfig.ogImage}`,
    telephone: input.telephone ?? siteConfig.contact.telephone,
    address: {
      "@type": "PostalAddress",
      streetAddress: input.address,
      addressLocality: input.city,
      addressRegion: input.region,
      postalCode: input.postalCode,
      addressCountry: "IR",
    },
    ...(input.latitude && input.longitude
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: input.latitude,
            longitude: input.longitude,
          },
        }
      : {}),
  };
}

// ---------- Article ----------
type ArticleInput = {
  title: string;
  description: string;
  slug: string;
  image?: string;
  publishedAt: string;
  updatedAt?: string;
  authorName?: string;
};

export function articleJsonLd(blog: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.description,
    image: blog.image ? [blog.image] : undefined,
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt ?? blog.publishedAt,
    author: {
      "@type": "Organization",
      name: blog.authorName ?? siteConfig.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}${siteConfig.logo}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}/blogs/${blog.slug}`,
    },
  };
}

// ---------- Person / ProfilePage ----------
type SpecialistInput = {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  cityLabel?: string | null;
  provinceLabel?: string | null;
  roleLabel?: string;
  createdAt?: string;
  tagline?: string | null;
  bio?: string | null;
  introduction?: string | null;
  phoneNumber?: string;
  skills?: { title: string; isActive: boolean }[];
  certificates?: string[];
  reviewCount?: number;
};

export function specialistJsonLd(specialist: SpecialistInput) {
  const url = `${siteConfig.url}/specialists/${specialist.id}`;
  const description =
    specialist.tagline || specialist.bio || specialist.introduction || undefined;
  const knowsAbout = uniqueLabels(
    (specialist.skills ?? [])
      .filter((skill) => skill.isActive)
      .map((skill) => skill.title),
  );

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name: specialist.fullName,
    dateCreated: specialist.createdAt,
    mainEntity: {
      "@type": "Person",
      "@id": `${url}#person`,
      name: specialist.fullName,
      ...(description ? { description } : {}),
      ...(specialist.avatarUrl
        ? { image: toAbsoluteUrl(specialist.avatarUrl) }
        : {}),
      ...(specialist.roleLabel ? { jobTitle: specialist.roleLabel } : {}),
      url,
      ...(specialist.phoneNumber ? { telephone: specialist.phoneNumber } : {}),
      ...(specialist.cityLabel
        ? {
            address: {
              "@type": "PostalAddress",
              addressLocality: specialist.cityLabel,
              ...(specialist.provinceLabel
                ? { addressRegion: specialist.provinceLabel }
                : {}),
              addressCountry: "IR",
            },
          }
        : {}),
      ...(knowsAbout.length ? { knowsAbout } : {}),
      ...(specialist.certificates?.length
        ? { award: specialist.certificates }
        : {}),
      ...(specialist.roleLabel
        ? {
            hasOccupation: {
              "@type": "Occupation",
              name: specialist.roleLabel,
              ...(specialist.cityLabel
                ? {
                    occupationLocation: {
                      "@type": "City",
                      name: specialist.cityLabel,
                      containedInPlace: {
                        "@type": "Country",
                        name: "IR",
                      },
                    },
                  }
                : {}),
            },
          }
        : {}),
    },
    ...(specialist.reviewCount
      ? {
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/ReviewAction",
            userInteractionCount: specialist.reviewCount,
          },
        }
      : {}),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };
}

// ---------- FAQPage ----------
type FaqInput = { question: string; answer: string }[];

export function faqJsonLd(faqs: FaqInput) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

// ---------- BreadcrumbList ----------
type BreadcrumbInput = { label: string; path?: string }[];

export function breadcrumbJsonLd(items: BreadcrumbInput) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.path ? { item: `${siteConfig.url}${item.path}` } : {}),
    })),
  };
}

// ---------- Product ----------
type ProductVariantInput = {
  size?: number;
  secondSize?: number;
  thickness?: number;
  weight?: number;
  standard?: string;
  color?: string;
  sku?: string;
  price?: number;
  isActive?: boolean;
  isAvailable?: boolean;
};

type ProductInput = {
  slug: string;
  name: string;
  imageUrl?: string;
  description?: string;
  startingPrice?: number;
  galleryImageUrls?: string[];
  projectApplicationTypes?: string[];
  variants?: ProductVariantInput[];
  categoryName?: string;
  category?: { name?: string };
  hasSize?: boolean;
  hasThickness?: boolean;
  hasWeight?: boolean;
  hasStandard?: boolean;
  hasColor?: boolean;
  isActive?: boolean;
  isAvailable?: boolean;
};

/** قیمت‌ها در سایت تومان‌اند، ولی واحد استاندارد ISO برای ایران ریال (IRR) است. */
const TOMAN_TO_RIAL = 10;

const SCHEMA_IN_STOCK = "https://schema.org/InStock";
const SCHEMA_OUT_OF_STOCK = "https://schema.org/OutOfStock";

const isMarkedUnavailable = (value?: boolean) => value === false;

const isVariantInStock = (variant: ProductVariantInput) => {
  if (isMarkedUnavailable(variant.isAvailable) || isMarkedUnavailable(variant.isActive)) {
    return false;
  }
  return typeof variant.price === "number" && variant.price > 0;
};

const productAvailability = (
  product: ProductInput,
  variants: ProductVariantInput[],
) => {
  if (isMarkedUnavailable(product.isAvailable) || isMarkedUnavailable(product.isActive)) {
    return SCHEMA_OUT_OF_STOCK;
  }

  if (variants.some(isVariantInStock)) {
    return SCHEMA_IN_STOCK;
  }

  const hasExplicitlyUnavailableVariant = variants.some(
    (variant) =>
      isMarkedUnavailable(variant.isAvailable) ||
      isMarkedUnavailable(variant.isActive),
  );
  if (hasExplicitlyUnavailableVariant) {
    return SCHEMA_OUT_OF_STOCK;
  }

  return product.startingPrice && product.startingPrice > 0
    ? SCHEMA_IN_STOCK
    : SCHEMA_OUT_OF_STOCK;
};

const PROJECT_APPLICATION_LABELS: Record<string, string> = {
  building_construction: "ساختمان‌سازی",
  shed_construction: "سوله‌سازی",
  civil_and_road: "عمرانی و راه",
  heavy_industry: "صنایع سنگین",
};

const variantSizeLabel = ({ size, secondSize }: ProductVariantInput) => {
  if (size != null && secondSize != null) return `${size}-${secondSize}`;
  return size ?? secondSize;
};

export function productJsonLd(product: ProductInput) {
  const url = `${siteConfig.url}/products/${product.slug}`;
  const variants = product.variants ?? [];

  const images = uniqueLabels([
    product.imageUrl,
    ...(product.galleryImageUrls ?? []),
  ]).map(toAbsoluteUrl);

  const variantPrices = variants
    .map((variant) => variant.price)
    .filter((price): price is number => typeof price === "number" && price > 0)
    .map((price) => price * TOMAN_TO_RIAL);

  const startingPrice =
    product.startingPrice && product.startingPrice > 0
      ? product.startingPrice * TOMAN_TO_RIAL
      : undefined;

  const seller = { "@type": "Organization", name: siteConfig.name };
  const price = variantPrices.length === 1 ? variantPrices[0] : startingPrice;
  const availability = productAvailability(product, variants);

  const offers =
    variantPrices.length > 1
      ? {
          "@type": "AggregateOffer",
          url,
          priceCurrency: "IRR",
          lowPrice: Math.min(...variantPrices),
          highPrice: Math.max(...variantPrices),
          offerCount: variantPrices.length,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller,
        }
      : price
        ? {
            "@type": "Offer",
            url,
            priceCurrency: "IRR",
            price,
            availability,
            itemCondition: "https://schema.org/NewCondition",
            seller,
          }
        : undefined;

  const specs: { name: string; values: (string | number | undefined)[] }[] = [
    { name: "سایز", values: product.hasSize ? variants.map(variantSizeLabel) : [] },
    {
      name: "ضخامت (میلی‌متر)",
      values: product.hasThickness ? variants.map((v) => v.thickness) : [],
    },
    {
      name: "وزن شاخه (کیلوگرم)",
      values: product.hasWeight ? variants.map((v) => v.weight) : [],
    },
    {
      name: "استاندارد",
      values: product.hasStandard ? variants.map((v) => v.standard) : [],
    },
    { name: "رنگ", values: product.hasColor ? variants.map((v) => v.color) : [] },
    {
      name: "کاربرد",
      values: (product.projectApplicationTypes ?? []).map(
        (type) => PROJECT_APPLICATION_LABELS[type] ?? type,
      ),
    },
  ];

  const additionalProperty = specs
    .map(({ name, values }) => ({ name, labels: uniqueLabels(values) }))
    .filter(({ labels }) => labels.length > 0)
    .map(({ name, labels }) => ({
      "@type": "PropertyValue",
      name,
      value: labels.join("، "),
    }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": url,
    url,
    name: product.name,
    description: product.description || product.name,
    image: images.length ? images : undefined,
    sku: variants.find((variant) => variant.sku)?.sku,
    category: product.category?.name ?? product.categoryName,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    ...(additionalProperty.length ? { additionalProperty } : {}),
    ...(offers ? { offers } : {}),
  };
}

// ---------- ItemList (for category/listing pages) ----------
type ItemListInput = { name: string; slug: string; basePath: string }[];

export function itemListJsonLd(items: ItemListInput) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: `${siteConfig.url}${item.basePath}/${item.slug}`,
    })),
  };
}