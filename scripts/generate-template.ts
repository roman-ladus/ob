import fs from 'node:fs';
import path from 'node:path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from 'docx';

async function main() {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: 'Titlul articolului',
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            children: [
              new TextRun(
                'Primul paragraf devine rezumatul scurt de pe site. Scrieți aici esența articolului.',
              ),
            ],
          }),
          new Paragraph({
            text: 'Un subtitlu',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [
              new TextRun('Textul secțiunii. Puteți folosi '),
              new TextRun({ text: 'bold', bold: true }),
              new TextRun(' sau liste:'),
            ],
          }),
          new Paragraph({ text: 'Primul punct', bullet: { level: 0 } }),
          new Paragraph({ text: 'Al doilea punct', bullet: { level: 0 } }),
          new Paragraph({
            text: 'O citare importantă',
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [new TextRun('„Un citat poate folosi stilul Quote în Word.”')],
            style: 'Quote',
          }),
        ],
      },
    ],
    styles: {
      paragraphStyles: [
        {
          id: 'Quote',
          name: 'Quote',
          basedOn: 'Normal',
          next: 'Normal',
          run: { italics: true },
        },
      ],
    },
  });
  const buf = await Packer.toBuffer(doc);
  const out = path.join(process.cwd(), 'public', 'model-articol.docx');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log('Wrote', out);
}

main();