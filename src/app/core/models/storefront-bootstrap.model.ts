export interface StorefrontNavLink {
  label: string;
  path: string;
  query?: Record<string, string>;
}

export interface StorefrontCta {
  label: string;
  path: string;
  query?: Record<string, string>;
}

export interface StorefrontSite {
  brandName: string;
  brandTag: string;
  supportEmail: string;
  footerCopy: string;
  builtBy: string;
}

export interface StorefrontNavigation {
  primary: StorefrontNavLink[];
  mobileExtra: StorefrontNavLink[];
}

export interface StorefrontCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  showInNav: boolean;
  sortOrder: number;
}

export interface StorefrontHero {
  title: string;
  tagline: string;
  pillars: string;
  desktopImage: string;
  mobileImage: string;
  primaryCta: StorefrontCta;
  secondaryCta: StorefrontCta;
}

export interface StorefrontSectionCopy {
  eyebrow: string;
  title: string;
}

export interface StorefrontStory {
  eyebrow: string;
  title: string;
  lead: string;
  image: string;
  cta: StorefrontCta;
}

export interface StorefrontTestimonial {
  quote: string;
  name: string;
  role: string;
}

export interface StorefrontLanding {
  hero: StorefrontHero;
  categorySection: StorefrontSectionCopy;
  story: StorefrontStory;
  sections: {
    featured: StorefrontSectionCopy;
    newArrivals: StorefrontSectionCopy;
    bestSellers: StorefrontSectionCopy;
    testimonials: StorefrontSectionCopy;
  };
  testimonials: StorefrontTestimonial[];
}

export interface StorefrontAbout {
  title: string;
  subtitle: string;
  body: string[];
  image: string;
  ctas: StorefrontCta[];
}

export interface StorefrontFaq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface StorefrontMedia {
  loaderMark: string;
  heroDesktop: string;
  heroMobile: string;
  heroStory: string;
}

export interface StorefrontBootstrap {
  site: StorefrontSite;
  navigation: StorefrontNavigation;
  categories: StorefrontCategory[];
  landing: StorefrontLanding;
  about: StorefrontAbout;
  faqs: StorefrontFaq[];
  media: StorefrontMedia;
}
