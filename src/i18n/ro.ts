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
    a: 'Onorariul pentru consultația inițială se comunică la programare. Pentru dosarele care continuă, onorariul se stabilește în scris, în contractul de asistență juridică, înainte de începerea lucrului.',
  },
  {
    q: 'Ce documente să aduc la prima întâlnire?',
    a: 'Actul de identitate și toate documentele legate de situație: contracte, hotărâri, notificări, corespondență. Dacă nu sunteți sigur ce este relevant, aduceți tot ce aveți.',
  },
  {
    q: 'Oferiți consultații online?',
    a: 'Da. Consultațiile se pot desfășura prin apel video, iar documentele se pot transmite în prealabil prin e-mail.',
  },
  {
    q: 'În ce limbi pot fi consultat(ă)?',
    a: 'În limba română și în limba rusă.',
  },
];

const areasSummaries = {
  metaDescription:
    'Asistență juridică, redactare de acte și reprezentare în fața instanțelor de judecată, a notarilor și a autorităților publice din Republica Moldova.',
  title: 'Domenii de practică',
  lead: 'Asistență juridică, redactare de acte și reprezentare în fața instanțelor de judecată, a notarilor și a autorităților publice din Republica Moldova.',
  requestConsultation: 'Solicită o consultație',
  areas: [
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
      id: 'succesiuni',
      title: 'Succesiuni',
      summary:
        'Acceptarea moștenirii, testamente, repunerea în termen, împărțirea masei succesorale.',
      items: [
        'Consultanță la deschiderea succesiunii',
        'Redactarea testamentelor',
        'Repunerea în termenul de acceptare',
        'Împărțirea moștenirii între moștenitori',
        'Contestarea testamentelor',
        'Litigii între moștenitori',
      ],
    },
    {
      id: 'civil',
      title: 'Drept civil și contracte',
      summary:
        'Redactarea și verificarea contractelor, recuperarea datoriilor, despăgubiri.',
      items: [
        'Redactarea și analiza contractelor',
        'Recuperarea creanțelor',
        'Acțiuni în despăgubire',
        'Contracte de împrumut și garanții',
        'Notificări și somații',
        'Reprezentare în litigii civile',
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
      id: 'munca',
      title: 'Dreptul muncii',
      summary:
        'Contestarea concedierii, salarii neachitate, contracte individuale de muncă.',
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
      summary:
        'Înființarea societăților, contracte comerciale, asistență juridică permanentă.',
      items: [
        'Înființarea și modificarea SRL-urilor',
        'Contracte comerciale',
        'Asistență juridică lunară',
        'Relații cu partenerii și furnizorii',
        'Recuperarea creanțelor comerciale',
        'Conformitate și documente interne',
      ],
    },
  ],
};

const aboutContent = {
  metaDescription:
    'Sunt avocat în Chișinău și lucrez direct cu fiecare client. Nu deleg dosarele și nu promit rezultate pe care legea nu le poate garanta.',
  title: 'Despre mine',
  lead: 'Sunt avocat în Chișinău și lucrez direct cu fiecare client. Nu deleg dosarele și nu promit rezultate pe care legea nu le poate garanta.',
  quote:
    '„Un client bine informat ia decizii mai bune. Rolul meu este să-i ofer claritate, apoi să-i apăr interesele cu toată rigoarea.”',
  paragraphs: [
    'Am ales avocatura pentru că dreptul, bine aplicat, schimbă concret viața oamenilor: o moștenire primită la timp, un contract care nu lasă loc de interpretări, un copil care primește întreținerea cuvenită.',
    'Lucrez cu persoane fizice și cu mici afaceri, iar majoritatea clienților vin prin recomandare. Fiecare dosar primește aceeași atenție, indiferent de mărime, pentru că pentru omul din fața mea este, de cele mai multe ori, cea mai importantă problemă din acel moment.',
    'Prefer soluțiile negociate atunci când protejează interesul clientului, dar nu evit instanța atunci când ea este calea corectă.',
  ],
  careerNote:
    'Secțiunea „Parcurs profesional” (studii, admitere în profesie, experiență) se completează cu datele reale ale doamnei Botnaru.',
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
      'Avocat în Chișinău. Asistență juridică și reprezentare pentru persoane fizice și mici afaceri.',
    pages: 'Pagini',
    contact: 'Contact',
    admin: 'Administrare',
    legal1: '© 2026 Otilia Botnaru. Toate drepturile rezervate.',
    legal2:
      'Informațiile de pe acest site au caracter general și nu constituie consultanță juridică.',
  },
  home: {
    role: 'Cabinet de avocat în Chișinău',
    intro:
      'Asistență juridică atentă și discretă în dreptul civil, al familiei, al muncii și în afaceri. Vă explic clar opțiunile și vă reprezint ferm, de la prima consultație până la soluția finală.',
    areasTitle: 'Domenii în care vă pot ajuta',
    areasLead:
      'Fiecare dosar începe cu o întrebare simplă: ce rezultat vă doriți? De acolo construim împreună strategia potrivită.',
    stepsTitle: 'Cum lucrăm împreună',
    stepsLead:
      'Un proces clar, fără surprize, în care știți în orice moment ce urmează și cât costă.',
    blogTitle: 'Din blog',
    blogLead:
      'Explicații pe înțelesul tuturor despre situațiile juridice cu care oamenii se confruntă cel mai des.',
    allPosts: 'Toate articolele',
    areaDetails: 'Detalii',
    heroSecondary: 'Domenii de practică',
    facts: [
      ['Consultații în română și rusă', 'La birou, telefonic sau online'],
      ['Răspuns în 24 de ore', 'În zilele lucrătoare, la orice solicitare'],
      [
        'Confidențialitate deplină',
        'Secretul profesional protejează tot ce îmi spuneți',
      ],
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
      'Descrieți pe scurt situația, iar eu revin cu un răspuns în cel mult o zi lucrătoare pentru a stabili o consultație.',
    name: 'Nume și prenume',
    phone: 'Telefon',
    email: 'E-mail',
    area: 'Domeniu',
    areaPlaceholder: 'Alegeți domeniul',
    areaOther: 'Altceva',
    message: 'Pe scurt, despre situația dumneavoastră',
    consent:
      'Sunt de acord ca datele mele să fie folosite doar pentru a fi contactat(ă) în legătură cu această solicitare.',
    submit: 'Trimite solicitarea',
    successTitle: 'Mulțumesc',
    successBody:
      'Solicitarea a fost înregistrată. Vă răspund la adresa indicată în cel mult o zi lucrătoare.',
    failTitle: 'Nu am putut trimite mesajul',
    failBody: 'Încercați din nou sau sunați la telefonul cabinetului.',
    demoNote:
      'Demonstrație: formularul va fi conectat la e-mailul cabinetului la lansare.',
    office: 'Birou',
    hours: 'Program',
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
    siteTitle: 'Otilia Botnaru — Avocat',
    homeDesc:
      'Asistență juridică atentă și discretă în dreptul civil, al familiei, al muncii și în afaceri. Cabinet de avocat în Chișinău.',
  },
  notFound: {
    title: 'Pagina nu a fost găsită',
    lead: 'Este posibil ca adresa să fie greșită sau pagina să fi fost mutată.',
    back: 'Înapoi la pagina principală',
  },
  langSoon: (lang) => `Versiunea în limba ${lang} va fi disponibilă la lansare.`,
};