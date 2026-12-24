export type Locale = 'ro' | 'ru' | 'en';

export const LOCALES: Locale[] = ['ro', 'ru', 'en'];

export type HomeStep = { n: string; title: string; text: string };

export type PracticeAreaStrings = {
  id: string;
  title: string;
  summary: string;
  items: string[];
};

export type AboutContent = {
  metaDescription: string;
  title: string;
  lead: string;
  quote: string;
  paragraphs: string[];
  timelineTitle: string;
  timeline: { when: string; text: string }[];
  principlesTitle: string;
  principles: { title: string; text: string }[];
};

export type CollaborationOption = { id: string; title: string; text: string };

export type CollaborationContent = {
  title: string;
  feeNote: string;
  options: CollaborationOption[];
};

export type AreasSummaries = {
  metaDescription: string;
  title: string;
  lead: string;
  requestConsultation: string;
  areas: PracticeAreaStrings[];
};

export type LocalePageContent = {
  aboutContent: AboutContent;
  collaboration: CollaborationContent;
  contactFaq: { q: string; a: string }[];
  homeSteps: HomeStep[];
  areasSummaries: AreasSummaries;
};

export type UiStrings = {
  nav: {
    home: string;
    about: string;
    areas: string;
    blog: string;
    contact: string;
  };
  cta: { title: string; text: string; button: string };
  headerCta: string;
  footer: {
    tagline: string;
    pages: string;
    contact: string;
    legal1: string;
    legal2: string;
  };
  home: {
    role: string;
    intro: string;
    collaborationTitle?: string;
    areasTitle: string;
    areasLead: string;
    stepsTitle: string;
    stepsLead: string;
    blogTitle: string;
    blogLead: string;
    allPosts: string;
    facts: [string, string][];
    steps: HomeStep[];
    areaDetails?: string;
    heroSecondary?: string;
  };
  blog: {
    title: string;
    lead: string;
    filterAll: string;
    searchPlaceholder: string;
    empty: string;
    readMore: string;
    minRead: string;
  };
  article: {
    back: string;
    disclaimer: string;
    consult: string;
    signoff: string;
    signoffRole?: string;
    draftBanner: string;
  };
  contact: {
    title: string;
    lead: string;
    name: string;
    phone: string;
    email: string;
    area: string;
    areaPlaceholder: string;
    message: string;
    consent: string;
    submit: string;
    successTitle: string;
    successBody: string;
    failTitle: string;
    failBody?: string;
    office?: string;
    hours?: string;
    areaOther?: string;
    optional?: string;
    formTitle?: string;
    formSub?: string;
    serviceType?: string;
    servicePlaceholder?: string;
    messagePlaceholder?: string;
    detailsTitle?: string;
    callCta?: string;
    consultationsLabel?: string;
    consultationsValue?: string;
    mapLink?: string;
    whatsappLink?: string;
    whatsappFabLabel?: string;
    errors: Record<string, string>;
    faqTitle: string;
    faq: { q: string; a: string }[];
  };
  meta: {
    siteTitle: string;
    homeDesc: string;
  };
  notFound: { title: string; lead: string; back: string };
  langSoon: (lang: string) => string;
  media: {
    portraitAlt: string;
    portraitCaptionName: string;
    portraitCaptionRole: string;
    stockCollaborationAlt: string;
    stockCtaAlt: string;
    stockAreasAlt: string;
  };
};