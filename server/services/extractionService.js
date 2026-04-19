import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import { performOCR } from './ocrService.js';

export const processDocument = async (filePath, mimeType) => {
  let rawText = '';
  let format = '';

  try {
    if (mimeType === 'application/pdf') {
      format = 'pdf';
      const dataBuffer = fs.readFileSync(filePath);

      if (dataBuffer.length === 0) {
        throw new Error('The uploaded PDF is empty (0 bytes).');
      }

      try {
        const dataArray = new Uint8Array(dataBuffer);
        const pdf = new PDFParse(dataArray);
        await pdf.load();
        const data = await pdf.getText();
        rawText = data.text || '';
      } catch (pdfErr) {
        console.error('PDF parse failed:', pdfErr.message);
        throw new Error('Could not read this PDF. It may be corrupted, encrypted, or image-only. Try uploading as an image instead.');
      }

    } else if (mimeType.startsWith('image/')) {
      format = 'image';

      // Verify file exists and is non-empty
      const stats = fs.statSync(filePath);
      if (stats.size === 0) {
        throw new Error('The uploaded image is empty (0 bytes).');
      }

      rawText = await performOCR(filePath);

    } else {
      throw new Error(`Unsupported file type: ${mimeType}. Please upload a PDF or image (PNG, JPG).`);
    }
  } catch (err) {
    // Re-throw with context if it's not already our error
    if (err.message.includes('Unsupported') || err.message.includes('Could not') || err.message.includes('empty')) {
      throw err;
    }
    throw new Error(`Document processing failed: ${err.message}`);
  }

  // Basic cleaning of extracted text
  const cleanedText = rawText
    .replace(/\s+/g, ' ')
    .trim();

  return {
    rawText,
    cleanedText,
    metadata: {
      format,
      charCount: cleanedText.length,
    },
  };
};
