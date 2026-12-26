import type { LocalePageContent, UiStrings } from './types';

const homeSteps = [
  {
    n: 'Pasul 1',
    title: 'Prima discuție',
    text: 'Îmi povestiți situația, iar eu vă spun sincer dacă și cum vă pot ajuta.',
  },
  {
    n: 'Pasul 2',
    title: 'Analiza actelor',
    text: 'Studiez documentele, termenele și riscurile, apoi vă prezint opțiunile reale.',
  },
  {
    n: 'Pasul 3',
    title: 'Strategia și onorariul',
    text: 'Stabilim pașii, calendarul și onorariul, într-un contract de asistență juridică.',
  },
  {
    n: 'Pasul 4',
    title: 'Reprezentarea',
    text: 'Vă reprezint în negocieri, la notar, în instanță sau în fața autorităților.',
  },
] as const;

const contactFaq = [
  {
    q: 'Cât costă o consultație?',
    a: 'Onorariul se stabilește individual, în funcție de complexitatea situației, și vă este comunicat înainte de începerea lucrului. Pentru companii sunt disponibile și abonamente lunare.',
  },
  {
    q: 'Ce documente să aduc la prima întâlnire?',
    a: 'Actul de identitate și toate documentele legate de situație: contracte, hotărâri, notificări, corespondență. Dacă nu sunteți sigur ce este relevant, aduceți tot ce aveți.',
  },
  {
    q: 'Oferiți consultații online?',
    a: 'Da. Consultațiile se pot desfășura prin apel video, iar documentele se pot transmite în prealabil.',
  },
  {
    q: 'În ce limbi pot fi consultat(ă)?',
    a: 'În limba română și în limba engleză.',
  },
];

const collaboration = {
  title: 'Forme de colaborare',
  feeNote:
    'Onorariul se stabilește individual, în funcție de complexitatea situației, și vă este comunicat înainte de începerea lucrului.',
  options: [
    {
      id: 'consultatie',
      title: 'Consultanță juridică',
      text: 'Analiza situației dumneavoastră și explicarea clară a opțiunilor legale, la birou sau online.',
    },
    {
      id: 'abonament',
      title: 'Abonament juridic',
      text: 'Asistență juridică lunară pentru companii, adaptată nevoilor activității lor.',
    },
    {
      id: 'reprezentare',
      title: 'Reprezentare și asistență juridică',
      text: 'Reprezentare în fața instanțelor de judecată, a autorităților publice și în negocieri.',
    },
  ],
};

const areasSummaries = {
  metaDescription:
    'Consultanță, asistență și reprezentare juridică în drept civil, dreptul familiei, dreptul muncii, afaceri, imobiliare, protecția datelor, proprietate intelectuală și drept contravențional.',
  title: 'Domenii de practică',
  lead: 'Consultanță, asistență și reprezentare juridică pentru persoane fizice și companii, în domeniile de mai jos.',
  requestConsultation: 'Solicită o consultație',
  areas: [
    {
      id: 'civil',
      title: 'Drept civil',
      summary:
        'Contracte, obligații, recuperarea datoriilor, despăgubiri și litigii civile.',
      items: [
        'Redactarea și analiza contractelor',
        'Recuperarea creanțelor',
        'Acțiuni în despăgubire',
        'Notificări și somații',
        'Litigii civile',
        'Reprezentare în instanță',
      ],
    },
    {
      id: 'familie',
      title: 'Dreptul familiei',
      summary:
        'Divorț, partajul bunurilor, pensie de întreținere, stabilirea domiciliului copilului.',
      items: [
        'Divorț la oficiul de stare civilă sau în instanță',
        'Partajul bunurilor comune',
        'Pensie de întreținere pentru copii',
        'Stabilirea domiciliului copilului',
        'Program de vizită al părintelui',
        'Contracte matrimoniale',
      ],
    },
    {
      id: 'munca',
      title: 'Dreptul muncii',
      summary: 'Contestarea concedierii, salarii neachitate, contracte individuale de muncă.',
      items: [
        'Contestarea concedierii',
        'Recuperarea salariilor restante',
        'Redactarea contractelor de muncă',
        'Regulamente interne pentru angajatori',
        'Răspunderea materială',
        'Negocierea încetării raportului de muncă',
      ],
    },
    {
      id: 'afaceri',
      title: 'Consultanță pentru afaceri',
      summary: 'Înființarea societăților, contracte comerciale, asistență juridică permanentă.',
      items: [
        'Înființarea și modificarea SRL-urilor',
        'Contracte comerciale',
        'Asistență juridică lunară',
        'Relații cu partenerii și furnizorii',
        'Recuperarea creanțelor comerciale',
        'Conformitate și documente interne',
      ],
    },
    {
      id: 'imobiliare',
      title: 'Imobiliare',
      summary:
        'Verificarea bunurilor imobile înainte de cumpărare, tranzacții, litigii privind proprietatea.',
      items: [
        'Verificarea istoricului juridic al bunului',
        'Asistență la tranzacții notariale',
        'Contracte de locațiune',
        'Litigii privind dreptul de proprietate',
        'Partajul bunurilor imobile',
        'Relația cu registrul bunurilor imobile',
      ],
    },
    {
      id: 'date-personale',
      title: 'Protecția datelor cu caracter personal',
      summary:
        'Conformitatea cu legislația privind datele personale, pentru companii și persoane fizice.',
      items: [
        'Politici de confidențialitate și note de informare',
        'Evaluarea conformității prelucrărilor',
        'Contracte cu persoanele împuternicite',
        'Răspuns la solicitările persoanelor vizate',
        'Gestionarea incidentelor de securitate',
        'Plângeri privind încălcarea drepturilor',
      ],
    },
    {
      id: 'proprietate-intelectuala',
      title: 'Proprietate intelectuală',
      summary:
        'Protejarea mărcilor, a drepturilor de autor și a altor drepturi de proprietate intelectuală.',
      items: [
        'Înregistrarea mărcilor la AGEPI',
        'Contracte de cesiune și licență',
        'Drepturi de autor',
        'Opoziții și contestații',
        'Apărarea împotriva încălcărilor',
        'Clauze de proprietate intelectuală în contracte',
      ],
    },
    {
      id: 'contraventional',
      title: 'Drept contravențional',
      summary: 'Contestarea proceselor-verbale și apărarea în cauzele contravenționale.',
      items: [
        'Contestarea proceselor-verbale',
        'Apărare în procedura contravențională',
        'Reprezentare în instanță',
        'Sancțiuni în domeniul circulației rutiere',
        'Respectarea termenelor de contestare',
        'Încetarea procesului contravențional',
      ],
    },
  ],
};

const aboutContent = {
  metaDescription:
    'Sunt avocat în Chișinău și ofer consultanță, asistență și reprezentare juridică persoanelor fizice și juridice.',
  title: 'Despre mine',
  lead:
    'Sunt avocat în Chișinău și ofer consultanță, asistență și reprezentare juridică persoanelor fizice și juridice.',
  quote:
    '„Abordez fiecare cauză printr-o analiză atentă a situației și a prevederilor legale aplicabile, pentru a identifica soluțiile potrivite.”',
  paragraphs: [
    'În perioada 2023–2025 am parcurs stagiul profesional în avocatură, iar din anul 2025 exercit profesia de avocat. Activitatea mea vizează în principal domeniul dreptului civil, dreptul familiei, dreptul muncii, dreptul afacerilor, în care ofer consultanță, asistență și reprezentare juridică.',
    'Ofer consultații, asistență și reprezentare juridică persoanelor fizice și juridice. Pentru companii, ofer și servicii de asistență juridică în baza unor abonamente lunare, adaptate nevoilor activității lor.',
  ],
  timelineTitle: 'Parcurs profesional',
  timeline: [
    {
      when: '2025',
      text: 'Admisă în profesia de avocat · Cabinetul Avocatului Otilia Botnaru',
    },
    {
      when: '2023 – 2025',
      text: 'Stagiul profesional în avocatură',
    },
    {
      when: '2024',
      text: 'Master în drept, Universitatea de Stat din Moldova',
    },
    {
      when: '2022',
      text: 'Licență în drept, Universitatea „Alexandru Ioan Cuza” din Iași',
    },
  ],
  principlesTitle: 'Principiile după care lucrez',
  principles: [
    {
      title: 'Confidențialitate',
      text: 'Tot ce îmi spuneți rămâne între noi. Secretul profesional al avocatului este o obligație legală, nu doar o promisiune.',
    },
    {
      title: 'Claritate',
      text: 'Vă explic situația fără jargon: ce șanse aveți, ce riscuri există și ce costuri implică fiecare variantă.',
    },
    {
      title: 'Rigoare',
      text: 'Termenele procedurale nu iartă. Fiecare act este verificat, fiecare termen urmărit.',
    },
    {
      title: 'Disponibilitate',
      text: 'Răspund personal la mesaje și vă țin la curent cu fiecare etapă a dosarului.',
    },
  ],
};

export const roPages: LocalePageContent = {
  aboutContent,
  collaboration,
  contactFaq: [...contactFaq],
  homeSteps: [...homeSteps],
  areasSummaries,
};

export const roStrings: UiStrings = {
  nav: {
    home: 'Acasă',
    about: 'Despre mine',
    areas: 'Domenii de practică',
    blog: 'Blog',
    contact: 'Contact',
  },
  cta: {
    title: 'Aveți o situație juridică pe care vreți să o lămuriți?',
    text: 'Scrieți-mi câteva rânduri despre ce s-a întâmplat. Vă răspund personal și stabilim împreună următorul pas.',
    button: 'Programează o consultație',
  },
  headerCta: 'Programează o consultație',
  footer: {
    tagline:
      'Cabinetul Avocatului Otilia Botnaru — consultanță, asistență și reprezentare juridică în Chișinău.',
    pages: 'Pagini',
    contact: 'Contact',
    legal1: '© 2026 Cabinetul Avocatului Otilia Botnaru. Toate drepturile rezervate.',
    legal2:
      'Informațiile de pe acest site au caracter general și nu constituie consultanță juridică.',
  },
  home: {
    role: 'Cabinet de avocat în Chișinău',
    intro:
      'Consultanță, asistență și reprezentare juridică pentru persoane fizice și companii. Vă explic clar opțiunile și vă reprezint ferm, de la prima consultație până la soluția finală.',
    collaborationTitle: 'Forme de colaborare',
    areasTitle: 'Domenii în care vă pot ajuta',
    areasLead:
      'Consultanță și reprezentare în drept civil, dreptul familiei, dreptul muncii, afaceri, imobiliare, protecția datelor, proprietate intelectuală și drept contravențional.',
    stepsTitle: 'Cum lucrăm împreună',
    stepsLead:
      'Un proces clar, fără surprize, în care știți în orice moment ce urmează și cum se stabilește onorariul.',
    blogTitle: 'Din blog',
    blogLead:
      'Explicații pe înțelesul tuturor despre situațiile juridice cu care oamenii se confruntă cel mai des.',
    allPosts: 'Toate articolele',
    areaDetails: 'Detalii',
    heroSecondary: 'Domenii de practică',
    facts: [
      ['Consultații în română și engleză', 'La birou sau online'],
      ['Persoane fizice și companii', 'Abonamente lunare pentru companii'],
      ['Confidențialitate deplină', 'Secretul profesional protejează tot ce îmi spuneți'],
    ],
    steps: [...homeSteps],
  },
  blog: {
    title: 'Blog',
    lead:
      'Articole scurte despre drepturile și obligațiile dumneavoastră, explicate clar. Informațiile au caracter general și nu înlocuiesc o consultație.',
    filterAll: 'Toate',
    searchPlaceholder: 'Caută în articole',
    empty:
      'Niciun articol nu corespunde căutării. Încercați alt cuvânt sau alegeți „Toate”.',
    readMore: 'Citește articolul',
    minRead: 'min de citit',
  },
  article: {
    back: 'Înapoi la blog',
    disclaimer:
      'Acest articol are caracter informativ și nu constituie consultanță juridică. Fiecare situație are particularitățile ei. Pentru o analiză a cazului dumneavoastră,',
    consult: 'programați o consultație',
    signoff: 'Otilia Botnaru',
    signoffRole: 'Avocat, Chișinău',
    draftBanner: 'Acest articol este un ciornă și nu este public.',
  },
  contact: {
    title: 'Contact',
    lead:
      'Descrieți pe scurt situația, iar eu revin cu un răspuns pentru a stabili o consultație.',
    name: 'Nume și prenume',
    phone: 'Telefon',
    email: 'E-mail',
    area: 'Domeniu',
    areaPlaceholder: 'Alegeți domeniul',
    areaOther: 'Altceva',
    optional: '(opțional)',
    formTitle: 'Trimiteți o solicitare',
    formSub: 'Câteva rânduri sunt suficiente pentru a stabili o consultație.',
    serviceType: 'Tip de serviciu',
    servicePlaceholder: 'Alegeți serviciul',
    message: 'Pe scurt, despre situația dumneavoastră',
    messagePlaceholder: 'Ce s-a întâmplat și ce rezultat v-ați dori',
    detailsTitle: 'Date de contact',
    callCta: 'Sunați',
    consultationsLabel: 'Consultații',
    consultationsValue: 'La birou sau online, în română și engleză',
    consent:
      'Sunt de acord ca datele mele să fie folosite doar pentru a fi contactat(ă) în legătură cu această solicitare.',
    submit: 'Trimite solicitarea',
    demoDisabled:
      'Formularul este dezactivat în versiunea demonstrativă. Sunați la 060 395 361 sau scrieți pe WhatsApp.',
    successTitle: 'Mulțumesc',
    successBody:
      'Solicitarea a fost înregistrată. Vă voi contacta folosind datele indicate.',
    failTitle: 'Nu am putut trimite mesajul',
    failBody: 'Încercați din nou sau sunați la telefonul cabinetului.',
    office: 'Birou',
    hours: 'Program',
    mapLink: 'Deschide în Google Maps',
    whatsappLink: 'Scrieți pe WhatsApp',
    whatsappFabLabel: 'Scrieți-ne pe WhatsApp',
    errors: {
      'c-name': 'Introduceți numele.',
      'c-email':
        'Introduceți o adresă de e-mail validă, de exemplu nume@exemplu.md.',
      'c-msg': 'Scrieți câteva cuvinte despre situație.',
      'c-ok': 'Este nevoie de acordul dumneavoastră pentru a vă putea contacta.',
    },
    faqTitle: 'Întrebări frecvente',
    faq: [...contactFaq],
  },
  meta: {
    siteTitle: 'Otilia Botnaru',
    homeDesc:
      'Consultanță, asistență și reprezentare juridică pentru persoane fizice și companii. Cabinet de avocat în Chișinău.',
  },
  notFound: {
    title: 'Pagina nu a fost găsită',
    lead: 'Este posibil ca adresa să fie greșită sau pagina să fi fost mutată.',
    back: 'Înapoi la pagina principală',
  },
  media: {
    portraitAlt: 'Otilia Botnaru, avocat, în biroul său',
    portraitCaptionName: 'Otilia Botnaru',
    portraitCaptionRole: 'Avocat, Chișinău',
    stockCollaborationAlt:
      'Mâini care țin foi albe deasupra unui birou, lângă o cutie de dosare',
    stockCtaAlt: 'Biserică de piatră din Chișinău, la lumina zilei',
  },
  langSoon: (lang) => `Versiunea în limba ${lang} va fi disponibilă la lansare.`,
};