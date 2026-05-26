import type { ComponentConfig } from "@measured/puck";
import * as React from "react";

/* ------------------------------------------------------------------ */
/*  Shared style tokens — predefined STATIC class strings (Puck guide) */
/* ------------------------------------------------------------------ */

export const colorSchemes = {
  light: "bg-white text-zinc-900",
  dark: "bg-zinc-900 text-white",
  brand: "bg-indigo-600 text-white",
  cream: "bg-amber-50 text-zinc-900",
  slate: "bg-slate-100 text-zinc-900",
} as const;
export type ColorScheme = keyof typeof colorSchemes;

export const alignMap = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;
export type Align = keyof typeof alignMap;

const colorSchemeOptions = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "Brand", value: "brand" },
  { label: "Cream", value: "cream" },
  { label: "Slate", value: "slate" },
];
const alignOptions = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Right", value: "right" },
];

/* ------------------------------------------------------------------ */
/*  1) Banner — slim promo bar                                         */
/* ------------------------------------------------------------------ */

export type BannerProps = {
  text: string;
  colorScheme: ColorScheme;
  align: Align;
};

export const Banner: ComponentConfig<BannerProps> = {
  label: "Banner",
  fields: {
    text: { type: "text", label: "Text" },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
    align: { type: "radio", label: "Align", options: alignOptions },
  },
  defaultProps: {
    text: "🎉 Free shipping on orders over $50",
    colorScheme: "brand",
    align: "center",
  },
  render: ({ text, colorScheme, align }) => (
    <div className={`${colorSchemes[colorScheme]} ${alignMap[align]} px-4 py-2 text-sm font-medium tracking-wide`}>
      {text}
    </div>
  ),
};

/* ------------------------------------------------------------------ */
/*  2) Hero — KV 图                                                     */
/* ------------------------------------------------------------------ */

export type HeroProps = {
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  ctaHref: string;
  layout: "imageRight" | "imageLeft" | "imageBg";
  colorScheme: ColorScheme;
};

export const Hero: ComponentConfig<HeroProps> = {
  label: "Hero (KV)",
  fields: {
    title: { type: "text", label: "Title" },
    subtitle: { type: "textarea", label: "Subtitle" },
    imageUrl: { type: "text", label: "Image URL" },
    ctaText: { type: "text", label: "CTA text" },
    ctaHref: { type: "text", label: "CTA href" },
    layout: {
      type: "radio",
      label: "Layout",
      options: [
        { label: "Image right", value: "imageRight" },
        { label: "Image left", value: "imageLeft" },
        { label: "Image background", value: "imageBg" },
      ],
    },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
  },
  defaultProps: {
    title: "Crafted for everyday excellence",
    subtitle: "Premium materials. Thoughtful design. Built to last a lifetime.",
    imageUrl: "",
    ctaText: "Shop now",
    ctaHref: "#",
    layout: "imageRight",
    colorScheme: "light",
  },
  render: ({ title, subtitle, imageUrl, ctaText, ctaHref, layout, colorScheme }) => {
    const base = colorSchemes[colorScheme];
    if (layout === "imageBg") {
      return (
        <section className={`${base} relative overflow-hidden`}>
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
          )}
          <div className="relative mx-auto max-w-5xl px-6 py-24 text-center">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{title}</h1>
            <p className="mt-4 text-lg opacity-90 md:text-xl">{subtitle}</p>
            {ctaText && (
              <a href={ctaHref} className="mt-8 inline-block rounded-full bg-white px-8 py-3 font-semibold text-zinc-900 shadow-lg hover:scale-105 transition">
                {ctaText}
              </a>
            )}
          </div>
        </section>
      );
    }
    const reverse = layout === "imageLeft";
    return (
      <section className={`${base} px-6 py-16`}>
        <div className={`mx-auto flex max-w-6xl flex-col items-center gap-10 md:gap-16 ${reverse ? "md:flex-row-reverse" : "md:flex-row"}`}>
          <div className="flex-1 space-y-6">
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
            <p className="text-lg opacity-80">{subtitle}</p>
            {ctaText && (
              <a href={ctaHref} className="inline-block rounded-full bg-indigo-600 px-8 py-3 font-semibold text-white shadow hover:bg-indigo-700 transition">
                {ctaText}
              </a>
            )}
          </div>
          <div className="flex-1">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="" className="w-full rounded-2xl object-cover shadow-xl" />
            ) : (
              <div className="aspect-square w-full rounded-2xl bg-zinc-200" />
            )}
          </div>
        </div>
      </section>
    );
  },
};

/* ------------------------------------------------------------------ */
/*  3) FeatureList — 卖点图                                             */
/* ------------------------------------------------------------------ */

export type FeatureItem = { icon: string; title: string; description: string };
export type FeatureListProps = {
  heading: string;
  items: FeatureItem[];
  columns: "2" | "3" | "4";
  colorScheme: ColorScheme;
};

const columnsMap = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-3",
  "4": "md:grid-cols-4",
} as const;

export const FeatureList: ComponentConfig<FeatureListProps> = {
  label: "Feature List (卖点)",
  fields: {
    heading: { type: "text", label: "Heading" },
    columns: {
      type: "radio",
      label: "Columns",
      options: [
        { label: "2", value: "2" },
        { label: "3", value: "3" },
        { label: "4", value: "4" },
      ],
    },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
    items: {
      type: "array",
      label: "Features",
      arrayFields: {
        icon: { type: "text", label: "Icon (emoji)" },
        title: { type: "text", label: "Title" },
        description: { type: "textarea", label: "Description" },
      },
      defaultItemProps: { icon: "✨", title: "Feature", description: "What makes it great." },
    },
  },
  defaultProps: {
    heading: "Why you'll love it",
    columns: "3",
    colorScheme: "light",
    items: [
      { icon: "🌿", title: "Natural materials", description: "Sourced sustainably." },
      { icon: "⚡", title: "Lightning fast", description: "Up and running in seconds." },
      { icon: "🛡️", title: "Built to last", description: "10-year warranty included." },
    ],
  },
  render: ({ heading, items, columns, colorScheme }) => (
    <section className={`${colorSchemes[colorScheme]} px-6 py-16`}>
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-bold md:text-4xl">{heading}</h2>
        <div className={`mt-12 grid grid-cols-1 gap-8 ${columnsMap[columns]}`}>
          {items.map((it, i) => (
            <div key={i} className="rounded-2xl border border-zinc-200/30 p-6 text-center">
              <div className="text-4xl">{it.icon}</div>
              <h3 className="mt-4 text-lg font-semibold">{it.title}</h3>
              <p className="mt-2 text-sm opacity-75">{it.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  ),
};

/* ------------------------------------------------------------------ */
/*  4) SpecTable                                                       */
/* ------------------------------------------------------------------ */

export type SpecRow = { label: string; value: string };
export type SpecTableProps = {
  heading: string;
  rows: SpecRow[];
  colorScheme: ColorScheme;
};

export const SpecTable: ComponentConfig<SpecTableProps> = {
  label: "Spec Table",
  fields: {
    heading: { type: "text", label: "Heading" },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
    rows: {
      type: "array",
      label: "Rows",
      arrayFields: {
        label: { type: "text", label: "Label" },
        value: { type: "text", label: "Value" },
      },
      defaultItemProps: { label: "Label", value: "Value" },
    },
  },
  defaultProps: {
    heading: "Specifications",
    colorScheme: "light",
    rows: [
      { label: "Material", value: "Aluminum" },
      { label: "Weight", value: "1.2 kg" },
      { label: "Dimensions", value: "30 × 20 × 5 cm" },
    ],
  },
  render: ({ heading, rows, colorScheme }) => (
    <section className={`${colorSchemes[colorScheme]} px-6 py-16`}>
      <div className="mx-auto max-w-3xl">
        <h2 className="text-3xl font-bold md:text-4xl">{heading}</h2>
        <dl className="mt-8 divide-y divide-zinc-200/30 border-y border-zinc-200/30">
          {rows.map((r, i) => (
            <div key={i} className="flex justify-between gap-4 py-4">
              <dt className="font-medium opacity-70">{r.label}</dt>
              <dd className="text-right font-semibold">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  ),
};

/* ------------------------------------------------------------------ */
/*  5) ImageShowcase                                                   */
/* ------------------------------------------------------------------ */

export type ShowcaseImage = { url: string; caption: string };
export type ImageShowcaseProps = {
  heading: string;
  images: ShowcaseImage[];
  columns: "1" | "2" | "3";
  colorScheme: ColorScheme;
};

const showcaseColMap = {
  "1": "md:grid-cols-1",
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-3",
} as const;

export const ImageShowcase: ComponentConfig<ImageShowcaseProps> = {
  label: "Image Showcase",
  fields: {
    heading: { type: "text", label: "Heading" },
    columns: {
      type: "radio",
      label: "Columns",
      options: [
        { label: "1", value: "1" },
        { label: "2", value: "2" },
        { label: "3", value: "3" },
      ],
    },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
    images: {
      type: "array",
      label: "Images",
      arrayFields: {
        url: { type: "text", label: "URL" },
        caption: { type: "text", label: "Caption" },
      },
      defaultItemProps: { url: "", caption: "" },
    },
  },
  defaultProps: {
    heading: "See it in detail",
    columns: "2",
    colorScheme: "light",
    images: [],
  },
  render: ({ heading, images, columns, colorScheme }) => (
    <section className={`${colorSchemes[colorScheme]} px-6 py-16`}>
      <div className="mx-auto max-w-6xl">
        <h2 className="text-3xl font-bold md:text-4xl">{heading}</h2>
        <div className={`mt-8 grid grid-cols-1 gap-6 ${showcaseColMap[columns]}`}>
          {images.map((img, i) => (
            <figure key={i} className="overflow-hidden rounded-2xl shadow">
              {img.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img.url} alt={img.caption} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="aspect-[4/3] w-full bg-zinc-200" />
              )}
              {img.caption && <figcaption className="bg-black/5 px-4 py-2 text-sm">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  ),
};

/* ------------------------------------------------------------------ */
/*  6) FAQ                                                             */
/* ------------------------------------------------------------------ */

export type FaqItem = { question: string; answer: string };
export type FAQProps = {
  heading: string;
  items: FaqItem[];
  colorScheme: ColorScheme;
};

export const FAQ: ComponentConfig<FAQProps> = {
  label: "FAQ",
  fields: {
    heading: { type: "text", label: "Heading" },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
    items: {
      type: "array",
      label: "Items",
      arrayFields: {
        question: { type: "text", label: "Question" },
        answer: { type: "textarea", label: "Answer" },
      },
      defaultItemProps: { question: "Question?", answer: "Answer." },
    },
  },
  defaultProps: {
    heading: "Frequently asked questions",
    colorScheme: "light",
    items: [
      { question: "What's in the box?", answer: "Everything you need to get started." },
      { question: "How long does shipping take?", answer: "2–5 business days." },
    ],
  },
  render: ({ heading, items, colorScheme }) => (
    <section className={`${colorSchemes[colorScheme]} px-6 py-16`}>
      <div className="mx-auto max-w-3xl">
        <h2 className="text-3xl font-bold md:text-4xl">{heading}</h2>
        <div className="mt-8 space-y-4">
          {items.map((it, i) => (
            <details key={i} className="rounded-xl border border-zinc-200/30 p-4">
              <summary className="cursor-pointer font-semibold">{it.question}</summary>
              <p className="mt-2 opacity-80">{it.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  ),
};

/* ------------------------------------------------------------------ */
/*  7) CTA                                                             */
/* ------------------------------------------------------------------ */

export type CTAProps = {
  title: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  colorScheme: ColorScheme;
};

export const CTA: ComponentConfig<CTAProps> = {
  label: "CTA",
  fields: {
    title: { type: "text", label: "Title" },
    subtitle: { type: "textarea", label: "Subtitle" },
    buttonText: { type: "text", label: "Button text" },
    buttonHref: { type: "text", label: "Button href" },
    colorScheme: { type: "select", label: "Color", options: colorSchemeOptions },
  },
  defaultProps: {
    title: "Ready to upgrade your everyday?",
    subtitle: "Join thousands of happy customers.",
    buttonText: "Buy now",
    buttonHref: "#",
    colorScheme: "dark",
  },
  render: ({ title, subtitle, buttonText, buttonHref, colorScheme }) => (
    <section className={`${colorSchemes[colorScheme]} px-6 py-16 text-center`}>
      <div className="mx-auto max-w-3xl">
        <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
        <p className="mt-4 opacity-80">{subtitle}</p>
        {buttonText && (
          <a href={buttonHref} className="mt-8 inline-block rounded-full bg-white px-10 py-4 font-semibold text-zinc-900 shadow-lg hover:scale-105 transition">
            {buttonText}
          </a>
        )}
      </div>
    </section>
  ),
};
