/**
 * Zod schema mirroring the Puck Data we accept from the AI.
 * Restricted to our 7 component types and their valid field values
 * so any AI hallucination fails validation early.
 */
import { z } from "zod";

const colorScheme = z.enum(["light", "dark", "brand", "cream", "slate"]);
const align = z.enum(["left", "center", "right"]);

const banner = z.object({
  type: z.literal("Banner"),
  props: z.object({
    id: z.string(),
    text: z.string(),
    colorScheme,
    align,
  }),
});

const hero = z.object({
  type: z.literal("Hero"),
  props: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    imageUrl: z.string(),
    ctaText: z.string(),
    ctaHref: z.string(),
    layout: z.enum(["imageRight", "imageLeft", "imageBg"]),
    colorScheme,
  }),
});

const featureList = z.object({
  type: z.literal("FeatureList"),
  props: z.object({
    id: z.string(),
    heading: z.string(),
    columns: z.enum(["2", "3", "4"]),
    colorScheme,
    items: z
      .array(
        z.object({
          icon: z.string(),
          title: z.string(),
          description: z.string(),
        })
      )
      .min(1)
      .max(8),
  }),
});

const specTable = z.object({
  type: z.literal("SpecTable"),
  props: z.object({
    id: z.string(),
    heading: z.string(),
    colorScheme,
    rows: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .min(1)
      .max(20),
  }),
});

const imageShowcase = z.object({
  type: z.literal("ImageShowcase"),
  props: z.object({
    id: z.string(),
    heading: z.string(),
    columns: z.enum(["1", "2", "3"]),
    colorScheme,
    images: z.array(z.object({ url: z.string(), caption: z.string() })).max(12),
  }),
});

const faq = z.object({
  type: z.literal("FAQ"),
  props: z.object({
    id: z.string(),
    heading: z.string(),
    colorScheme,
    items: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .min(1)
      .max(20),
  }),
});

const cta = z.object({
  type: z.literal("CTA"),
  props: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    buttonText: z.string(),
    buttonHref: z.string(),
    colorScheme,
  }),
});

export const blockSchema = z.discriminatedUnion("type", [
  banner,
  hero,
  featureList,
  specTable,
  imageShowcase,
  faq,
  cta,
]);

export const pageDataSchema = z.object({
  root: z.object({
    props: z
      .object({ title: z.string().optional() })
      .passthrough()
      .default({}),
  }),
  content: z.array(blockSchema).min(1).max(20),
});

export type PageData = z.infer<typeof pageDataSchema>;
export type Block = z.infer<typeof blockSchema>;
