import { PDFParse } from 'pdf-parse';
import fs from 'fs';
(async () => {
  try {
    const dataBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Count 1\n/Kids [ 3 0 R ]\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [ 0 0 612 792 ]\n/Contents 4 0 R\n/Resources <<\n/Font <<\n/F1 <<\n/Type /Font\n/Subtype /Type1\n/BaseFont /Helvetica\n>>\n>>\n>>\n>>\nendobj\n4 0 obj\n<< /Length 51 >>\nstream\nBT\n/F1 24 Tf\n100 700 Td\n(Hello World) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000289 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n393\n%%EOF', 'utf8');
    const dataArray = new Uint8Array(dataBuffer);
    const p = new PDFParse(dataArray, { standardFontDataUrl: 'node_modules/pdfjs-dist/standard_fonts/' });
    await p.load();
    const text = await p.getText();
    console.log(typeof text, Array.isArray(text) ? text.length : 'not array');
    console.log(text);
  } catch (e) { console.error(e) }
})();
