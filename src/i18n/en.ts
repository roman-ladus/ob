import type { LocalePageContent, UiStrings } from './types';

const homeSteps = [
  {
    n: 'Step 1',
    title: 'Initial discussion',
    text: 'You outline your situation and I tell you honestly whether and how I can assist.',
  },
  {
    n: 'Step 2',
    title: 'Document review',
    text: 'I examine the documents, deadlines, and risks, then present realistic options.',
  },
  {
    n: 'Step 3',
    title: 'Strategy and fees',
    text: 'We agree on the steps, timeline, and fee in a legal services agreement.',
  },
  {
    n: 'Step 4',
    title: 'Representation',
    text: 'I represent you in negotiations, before a notary, in court, or with public authorities.',
  },
] as const;

const contactFaq = [
  {
    q: 'How much does a consultation cost?',
    a: 'The fee for the initial consultation is confirmed when you book. For ongoing matters, the fee is set out in writing in the legal services agreement before work begins.',
  },
  {
    q: 'What documents should I bring to the first meeting?',
    a: 'Your identity document and all papers relating to the matter: contracts, decisions, notices, correspondence. If you are unsure what is relevant, bring everything you have.',
  },
  {
    q: 'Do you offer online consultations?',
    a: 'Yes. Consultations can take place by video call, and documents can be sent in advance by email.',
  },
  {
    q: 'In which languages can I be advised?',
    a: 'In Romanian and Russian.',
  },
];

const areasSummaries = {
  metaDescription:
    'Legal assistance, drafting of documents, and representation before courts, notaries, and public authorities in the Republic of Moldova.',
  title: 'Practice areas',
  lead: 'Legal assistance, drafting of documents, and representation before courts, notaries, and public authorities in the Republic of Moldova.',
  requestConsultation: 'Request a consultation',
  areas: [
    {
      id: 'familie',
      title: 'Family law',
      summary:
        'Divorce, division of property, maintenance, determination of the child’s residence.',
      items: [
        'Divorce through the civil registry or in court',
        'Division of marital property',
        'Child maintenance',
        'Determination of the child’s residence',
        'Parental contact arrangements',
        'Marriage contracts',
      ],
    },
    {
      id: 'succesiuni',
      title: 'Inheritance',
      summary:
        'Acceptance of inheritance, wills, reinstatement of time limits, division of the estate.',
      items: [
        'Advice when opening succession',
        'Drafting wills',
        'Reinstatement of the acceptance period',
        'Division of the estate among heirs',
        'Contesting wills',
        'Disputes between heirs',
      ],
    },
    {
      id: 'civil',
      title: 'Civil law and contracts',
      summary:
        'Drafting and review of contracts, debt recovery, damages claims.',
      items: [
        'Drafting and analysis of contracts',
        'Debt recovery',
        'Damages actions',
        'Loan agreements and security',
        'Notices and formal demands',
        'Representation in civil disputes',
      ],
    },
    {
      id: 'imobiliare',
      title: 'Real estate',
      summary:
        'Due diligence before purchase, transactions, property disputes.',
      items: [
        'Legal history check of the property',
        'Support at notarial transactions',
        'Lease agreements',
        'Property title disputes',
        'Division of real estate',
        'Interaction with the land register',
      ],
    },
    {
      id: 'munca',
      title: 'Employment law',
      summary:
        'Challenging dismissal, unpaid wages, individual employment contracts.',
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
      summary:
        'Company formation, commercial contracts, ongoing legal support.',
      items: [
        'Formation and amendment of LLCs',
        'Commercial contracts',
        'Monthly legal retainer',
        'Relations with partners and suppliers',
        'Recovery of commercial debts',
        'Compliance and internal policies',
      ],
    },
  ],
};

const aboutContent = {
  metaDescription:
    'I am a lawyer in Chișinău and work directly with each client. I do not delegate cases and I do not promise outcomes the law cannot guarantee.',
  title: 'About me',
  lead: 'I am a lawyer in Chișinău and work directly with each client. I do not delegate cases and I do not promise outcomes the law cannot guarantee.',
  quote:
    '“A well-informed client makes better decisions. My role is to provide clarity, then to protect your interests with full rigour.”',
  paragraphs: [
    'I chose law because rights, properly applied, change people’s lives in concrete ways: an inheritance received on time, a contract that leaves no room for doubt, a child who receives the maintenance they are due.',
    'I work with individuals and small businesses; most clients come by referral. Every case receives the same attention, because for the person in front of me it is, more often than not, the most important problem at that moment.',
    'I favour negotiated solutions when they protect the client’s interest, but I do not avoid court when it is the right course.',
  ],
  careerNote:
    'The “Professional path” section (education, bar admission, experience) will be completed with Ms Botnaru’s actual details.',
  principlesTitle: 'Principles I work by',
  principles: [
    {
      title: 'Confidentiality',
      text: 'Everything you tell me stays between us. Legal professional privilege is a legal duty, not merely a promise.',
    },
    {
      title: 'Clarity',
      text: 'I explain your position without jargon: your prospects, the risks, and the cost of each option.',
    },
    {
      title: 'Rigour',
      text: 'Procedural deadlines are unforgiving. Every document is checked; every deadline tracked.',
    },
    {
      title: 'Availability',
      text: 'I respond to messages personally and keep you informed at every stage of the case.',
    },
  ],
};

export const enPages: LocalePageContent = {
  aboutContent,
  contactFaq: [...contactFaq],
  homeSteps: [...homeSteps],
  areasSummaries,
};

export const enStrings: UiStrings = {
  nav: {
    home: 'Home',
    about: 'About me',
    areas: 'Practice areas',
    blog: 'Blog',
    contact: 'Contact',
  },
  cta: {
    title: 'Do you have a legal matter you need to clarify?',
    text: 'Write a few lines about what has happened. I will reply personally and we will agree the next step together.',
    button: 'Book a consultation',
  },
  headerCta: 'Book a consultation',
  footer: {
    tagline:
      'Lawyer in Chișinău. Legal assistance and representation for individuals and small businesses.',
    pages: 'Pages',
    contact: 'Contact',
    admin: 'Administration',
    legal1: '© 2026 Otilia Botnaru. All rights reserved.',
    legal2:
      'Information on this website is general in nature and does not constitute legal advice.',
  },
  home: {
    role: 'Law office in Chișinău',
    intro:
      'Attentive, discreet legal assistance in civil, family, employment, and business law. I explain your options clearly and represent you firmly, from the first consultation to the final outcome.',
    areasTitle: 'Areas in which I can assist',
    areasLead:
      'Every case begins with a simple question: what outcome do you want? From there we build the right strategy together.',
    stepsTitle: 'How we work together',
    stepsLead:
      'A clear process without surprises: you always know what comes next and what it will cost.',
    blogTitle: 'From the blog',
    blogLead:
      'Plain-language explanations of the legal situations people face most often.',
    allPosts: 'All articles',
    areaDetails: 'Details',
    heroSecondary: 'Practice areas',
    facts: [
      ['Consultations in Romanian and Russian', 'In person, by phone, or online'],
      ['Response within 24 hours', 'On business days, for any enquiry'],
      [
        'Full confidentiality',
        'Legal professional privilege protects everything you tell me',
      ],
    ],
    steps: [...homeSteps],
  },
  blog: {
    title: 'Blog',
    lead:
      'Short articles on your rights and obligations, explained clearly. The information is general and does not replace a consultation.',
    filterAll: 'All',
    searchPlaceholder: 'Search articles',
    empty: 'No articles match your search. Try another term or choose “All”.',
    readMore: 'Read article',
    minRead: 'min read',
  },
  article: {
    back: 'Back to blog',
    disclaimer:
      'This article is for information only and does not constitute legal advice. Every situation has its own features. For an analysis of your case,',
    consult: 'book a consultation',
    signoff: 'Otilia Botnaru',
    signoffRole: 'Lawyer, Chișinău',
    draftBanner: 'This article is a draft and is not published.',
  },
  contact: {
    title: 'Contact',
    lead:
      'Briefly describe your situation and I will respond within one business day at the latest to arrange a consultation.',
    name: 'Full name',
    phone: 'Phone',
    email: 'Email',
    area: 'Area',
    areaPlaceholder: 'Select an area',
    areaOther: 'Other',
    message: 'Briefly, about your situation',
    consent:
      'I agree that my details may be used solely to contact me regarding this enquiry.',
    submit: 'Send enquiry',
    successTitle: 'Thank you',
    successBody:
      'Your enquiry has been received. I will reply to the address provided within one business day.',
    failTitle: 'Could not send the message',
    failBody: 'Please try again or call the office.',
    demoNote: 'Demo: the form will be connected to the office email at launch.',
    office: 'Office',
    hours: 'Hours',
    errors: {
      'c-name': 'Please enter your name.',
      'c-email': 'Please enter a valid email address, for example name@example.md.',
      'c-msg': 'Please write a few words about your situation.',
      'c-ok': 'Your consent is required so that we may contact you.',
    },
    faqTitle: 'Frequently asked questions',
    faq: [...contactFaq],
  },
  meta: {
    siteTitle: 'Otilia Botnaru — Lawyer',
    homeDesc:
      'Attentive, discreet legal assistance in civil, family, employment, and business law. Law office in Chișinău.',
  },
  notFound: {
    title: 'Page not found',
    lead: 'The address may be incorrect or the page may have been moved.',
    back: 'Back to home',
  },
  langSoon: (lang) => `The ${lang} version will be available at launch.`,
};