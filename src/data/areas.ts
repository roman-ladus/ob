export type PracticeArea = {
  id: string;
  title: string;
  summary: string;
  items: string[];
};

export const AREAS: PracticeArea[] = [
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
];