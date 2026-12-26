import type { LocalePageContent, UiStrings } from './types';

const homeSteps = [
  {
    n: 'Step 1',
    title: 'First conversation',
    text: 'You tell me what happened, and I explain honestly whether and how I can help.',
  },
  {
    n: 'Step 2',
    title: 'Reviewing documents',
    text: 'I study the documents, deadlines and risks, then present the realistic options.',
  },
  {
    n: 'Step 3',
    title: 'Strategy and fees',
    text: 'We agree on the steps, timeline and fee in a legal assistance contract.',
  },
  {
    n: 'Step 4',
    title: 'Representation',
    text: 'I represent you in negotiations, before a notary, in court or with public authorities.',
  },
] as const;

const contactFaq = [
  {
    q: 'How much does a consultation cost?',
    a: 'Fees are set individually, depending on the complexity of the matter, and are communicated to you before work begins. Monthly retainers are also available for companies.',
  },
  {
    q: 'What should I bring to the first meeting?',
    a: 'Your ID and all documents related to the matter: contracts, decisions, notices, correspondence. If you are unsure what matters, bring everything you have.',
  },
  {
    q: 'Do you offer online consultations?',
    a: 'Yes. Consultations can take place by video call, and documents can be sent in advance.',
  },
  {
    q: 'In which languages can I be advised?',
    a: 'In Romanian and English.',
  },
];

const collaboration = {
  title: 'Ways we can work together',
  feeNote:
    'Fees are set individually, depending on the complexity of the matter, and are communicated to you before work begins.',
  options: [
    {
      id: 'consultatie',
      title: 'Legal consultation',
      text: 'Analysis of your situation and a clear explanation of your legal options, in the office or online.',
    },
    {
      id: 'abonament',
      title: 'Legal retainer',
      text: 'Monthly legal support for companies, tailored to their business needs.',
    },
    {
      id: 'reprezentare',
      title: 'Representation and legal assistance',
      text: 'Representation before courts, public authorities and in negotiations.',
    },
  ],
};

const areasSummaries = {
  metaDescription:
    'Consultation, legal assistance and representation in civil law, family law, employment law, business, real estate, data protection, intellectual property and contravention law.',
  title: 'Practice areas',
  lead: 'Consultation, legal assistance and representation for individuals and companies in the areas below.',
  requestConsultation: 'Request a consultation',
  areas: [
    {
      id: 'civil',
      title: 'Civil law',
      summary: 'Contracts, obligations, debt recovery, damages and civil disputes.',
      items: [
        'Drafting and reviewing contracts',
        'Debt recovery',
        'Damages claims',
        'Notices and demand letters',
        'Civil disputes',
        'Court representation',
      ],
    },
    {
      id: 'familie',
      title: 'Family law',
      summary:
        'Divorce, division of assets, child maintenance, determining the child’s residence.',
      items: [
        'Divorce at the civil status office or in court',
        'Division of marital property',
        'Child maintenance',
        'Determining the child’s residence',
        'Parental contact schedule',
        'Marital agreements',
      ],
    },
    {
      id: 'munca',
      title: 'Employment law',
      summary: 'Challenging dismissal, unpaid wages, employment contracts.',
      items: [
        'Challenging dismissal',
        'Recovery of unpaid wages',
        'Drafting employment contracts',
        'Internal regulations for employers',
        'Financial liability',
        'Negotiating termination of employment',
      ],
    },
    {
      id: 'afaceri',
      title: 'Business advisory',
      summary: 'Company formation, commercial contracts, ongoing legal support.',
      items: [
        'Formation and amendment of limited liability companies',
        'Commercial contracts',
        'Monthly legal assistance',
        'Relations with partners and suppliers',
        'Recovery of commercial debts',
        'Compliance and internal documents',
      ],
    },
    {
      id: 'imobiliare',
      title: 'Real estate',
      summary:
        'Due diligence before purchase, transactions, disputes over property rights.',
      items: [
        'Legal history review of the property',
        'Support at notarial transactions',
        'Lease agreements',
        'Property rights disputes',
        'Division of real estate',
        'Interaction with the land registry',
      ],
    },
    {
      id: 'date-personale',
      title: 'Personal data protection',
      summary:
        'Compliance with personal data legislation for companies and individuals.',
      items: [
        'Privacy policies and information notices',
        'Assessment of processing compliance',
        'Data processor agreements',
        'Responses to data subjects’ requests',
        'Security incident management',
        'Complaints about rights violations',
      ],
    },
    {
      id: 'proprietate-intelectuala',
      title: 'Intellectual property',
      summary:
        'Protection of trade marks, copyright and other intellectual property rights.',
      items: [
        'Trade mark registration with AGEPI',
        'Assignment and licence agreements',
        'Copyright',
        'Oppositions and challenges',
        'Defence against infringement',
        'Intellectual property clauses in contracts',
      ],
    },
    {
      id: 'contraventional',
      title: 'Contravention law',
      summary: 'Challenging reports and defence in contravention proceedings.',
      items: [
        'Challenging official reports',
        'Defence in contravention procedure',
        'Court representation',
        'Road traffic penalties',
        'Meeting appeal deadlines',
        'Ending contravention proceedings',
      ],
    },
  ],
};

const aboutContent = {
  metaDescription:
    'I am a lawyer in Chișinău and provide consultation, legal assistance and representation for individuals and companies.',
  title: 'About me',
  lead:
    'I am a lawyer in Chișinău and provide consultation, legal assistance and representation for individuals and companies.',
  quote:
    '“I approach every matter through a careful analysis of the situation and the applicable legal provisions, in order to identify the right solutions.”',
  paragraphs: [
    'Between 2023 and 2025 I completed my professional traineeship in the legal profession, and since 2025 I have practised as a lawyer. My work focuses mainly on civil law, family law, employment law and business law, where I provide consultation, legal assistance and representation.',
    'I provide consultation, legal assistance and representation for individuals and companies. For companies I also offer legal support under monthly retainers adapted to their business needs.',
  ],
  timelineTitle: 'Professional path',
  timeline: [
    {
      when: '2025',
      text: 'Admitted to the legal profession · Otilia Botnaru Law Office',
    },
    {
      when: '2023 – 2025',
      text: 'Professional traineeship in the legal profession',
    },
    {
      when: '2024',
      text: 'Master’s in law, Moldova State University',
    },
    {
      when: '2022',
      text: 'Bachelor’s in law, „Alexandru Ioan Cuza” University of Iași',
    },
  ],
  principlesTitle: 'Principles I work by',
  principles: [
    {
      title: 'Confidentiality',
      text: 'Everything you tell me stays between us. Legal professional privilege is a legal duty, not just a promise.',
    },
    {
      title: 'Clarity',
      text: 'I explain your situation without jargon: your chances, the risks and what each option costs.',
    },
    {
      title: 'Rigor',
      text: 'Procedural deadlines are unforgiving. Every document is checked, every deadline tracked.',
    },
    {
      title: 'Availability',
      text: 'I reply to messages personally and keep you informed at every stage of the matter.',
    },
  ],
};

export const enPages: LocalePageContent = {
  aboutContent,
  collaboration,
  contactFaq: [...contactFaq],
  homeSteps: [...homeSteps],
  areasSummaries,
};

export const enStrings: UiStrings = {
  nav: {
    home: 'Home',
    about: 'About',
    areas: 'Practice areas',
    blog: 'Blog',
    contact: 'Contact',
  },
  cta: {
    title: 'Do you have a legal situation you want to clarify?',
    text: 'Write a few lines about what happened. I will reply personally and we will decide the next step together.',
    button: 'Book a consultation',
  },
  headerCta: 'Book a consultation',
  footer: {
    tagline:
      'Otilia Botnaru Law Office — consultation, legal assistance and representation in Chișinău.',
    pages: 'Pages',
    contact: 'Contact',
    legal1: '© 2026 Otilia Botnaru Law Office. All rights reserved.',
    legal2: 'Information on this site is general in nature and does not constitute legal advice.',
  },
  home: {
    role: 'Law office in Chișinău',
    intro:
      'Consultation, legal assistance and representation for individuals and companies. I explain your options clearly and represent you resolutely, from the first consultation to the final outcome.',
    collaborationTitle: 'Ways we can work together',
    areasTitle: 'Areas in which I can help',
    areasLead:
      'Consultation and representation in civil law, family law, employment law, business, real estate, data protection, intellectual property and contravention law.',
    stepsTitle: 'How we work together',
    stepsLead:
      'A clear process without surprises: you always know what comes next and how fees are agreed.',
    blogTitle: 'From the blog',
    blogLead:
      'Plain-language explanations of the legal situations people face most often.',
    allPosts: 'All articles',
    areaDetails: 'Details',
    heroSecondary: 'Practice areas',
    facts: [
      ['Consultations in Romanian and English', 'In the office or online'],
      ['Individuals and companies', 'Monthly retainers for companies'],
      ['Full confidentiality', 'Legal privilege protects everything you tell me'],
    ],
    steps: [...homeSteps],
  },
  blog: {
    title: 'Blog',
    lead:
      'Short articles on your rights and obligations, explained clearly. The information is general and does not replace a consultation.',
    filterAll: 'All',
    searchPlaceholder: 'Search articles',
    empty: 'No article matches your search. Try another word or choose “All”.',
    readMore: 'Read article',
    minRead: 'min read',
  },
  article: {
    back: 'Back to blog',
    disclaimer:
      'This article is for information only and does not constitute legal advice. Every situation is different. For an analysis of your case,',
    consult: 'book a consultation',
    signoff: 'Otilia Botnaru',
    signoffRole: 'Lawyer, Chișinău',
    draftBanner: 'This article is a draft and is not published.',
  },
  contact: {
    title: 'Contact',
    lead: 'Briefly describe your situation and I will get back to you to arrange a consultation.',
    name: 'Full name',
    phone: 'Phone',
    email: 'E-mail',
    area: 'Area',
    areaPlaceholder: 'Choose an area',
    areaOther: 'Other',
    optional: '(optional)',
    formTitle: 'Send an enquiry',
    formSub: 'A few lines are enough to arrange a consultation.',
    serviceType: 'Type of service',
    servicePlaceholder: 'Choose a service',
    message: 'Briefly, about your situation',
    messagePlaceholder: 'What happened and what outcome you are looking for',
    detailsTitle: 'Contact details',
    callCta: 'Call',
    consultationsLabel: 'Consultations',
    consultationsValue: 'In the office or online, in Romanian and English',
    consent:
      'I agree that my details may be used solely to contact me regarding this enquiry.',
    submit: 'Send enquiry',
    demoDisabled:
      'The form is disabled in the demo version. Call +373 60 395 361 or write on WhatsApp.',
    successTitle: 'Thank you',
    successBody: 'Your enquiry has been recorded. I will contact you using the details provided.',
    failTitle: 'We could not send your message',
    failBody: 'Please try again or call the office.',
    office: 'Office',
    hours: 'Hours',
    mapLink: 'Open in Google Maps',
    whatsappLink: 'Message on WhatsApp',
    whatsappFabLabel: 'Write to us on WhatsApp',
    errors: {
      'c-name': 'Please enter your name.',
      'c-email': 'Please enter a valid e-mail address, for example name@example.com.',
      'c-msg': 'Please write a few words about your situation.',
      'c-ok': 'Your consent is required so that we may contact you.',
    },
    faqTitle: 'Frequently asked questions',
    faq: [...contactFaq],
  },
  meta: {
    siteTitle: 'Otilia Botnaru',
    homeDesc:
      'Consultation, legal assistance and representation for individuals and companies. Law office in Chișinău.',
  },
  notFound: {
    title: 'Page not found',
    lead: 'The address may be wrong or the page may have moved.',
    back: 'Back to home',
  },
  media: {
    portraitAlt: 'Otilia Botnaru, lawyer, in her office',
    portraitCaptionName: 'Otilia Botnaru',
    portraitCaptionRole: 'Lawyer, Chișinău',
    stockCollaborationAlt:
      'Hands holding blank sheets above a desk, beside a file box',
    stockCtaAlt: 'Stone church in Chișinău in daylight',
  },
  langSoon: (lang) => `The ${lang} version will be available at launch.`,
};