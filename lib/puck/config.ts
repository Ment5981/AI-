import type { Config, Data } from "@measured/puck";
import {
  Banner,
  Hero,
  FeatureList,
  SpecTable,
  ImageShowcase,
  FAQ,
  CTA,
  type BannerProps,
  type HeroProps,
  type FeatureListProps,
  type SpecTableProps,
  type ImageShowcaseProps,
  type FAQProps,
  type CTAProps,
} from "@/components/blocks";

export type Components = {
  Banner: BannerProps;
  Hero: HeroProps;
  FeatureList: FeatureListProps;
  SpecTable: SpecTableProps;
  ImageShowcase: ImageShowcaseProps;
  FAQ: FAQProps;
  CTA: CTAProps;
};

export const puckConfig: Config<Components> = {
  components: {
    Banner,
    Hero,
    FeatureList,
    SpecTable,
    ImageShowcase,
    FAQ,
    CTA,
  },
  categories: {
    Hero: { components: ["Banner", "Hero"] },
    Content: { components: ["FeatureList", "SpecTable", "ImageShowcase", "FAQ"] },
    Conversion: { components: ["CTA"] },
  },
};

export const emptyData: Data = {
  root: { props: {} },
  content: [],
};

export type PageData = Data;
