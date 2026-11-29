import fs from 'node:fs';
import path from 'node:path';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

const FIXTURES = [
  {
    file: 'ro.docx',
    title: 'Articol test limba română',
    excerpt: 'Primul paragraf devine rezumatul scurt de pe site. Text de test pentru Playwright.',
    body: 'Conținut extins pentru previzualizare și publicare.',
  },
  {
    file: 'ru.docx',
    title: 'Тестовая статья на русском',
    excerpt: 'Первый абзац становится кратким описанием на сайте. Тестовый текст для Playwright.',
    body: 'Расширенное содержание для предпросмотра и публикации.',
  },
  {
    file: 'en.docx',
    title: 'English language test article',
    excerpt: 'The first paragraph becomes the short excerpt on the site. Playwright test text.',
    body: 'Extended body content for preview and publishing.',
  },
] as const;

async function buildDoc(title: string, excerpt: string, body: string) {
  return new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
          new Paragraph({ children: [new TextRun(excerpt)] }),
          new Paragraph({ children: [new TextRun(body)] }),
        ],
      },
    ],
  });
}

async function main() {
  const outDir = path.join(process.cwd(), 'test-fixtures');
  fs.mkdirSync(outDir, { recursive: true });
  for (const { file, title, excerpt, body } of FIXTURES) {
    const doc = await buildDoc(title, excerpt, body);
    const buf = await Packer.toBuffer(doc);
    fs.writeFileSync(path.join(outDir, file), buf);
  }
  console.log('Wrote', FIXTURES.length, 'fixtures to', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
