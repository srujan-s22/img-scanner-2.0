import Tesseract from 'tesseract.js';

/**
 * Placeholder / actual implementation for OCR.
 * Using tesseract.js for images. This handles both typed and handwritten (to varying degrees of success).
 * Structured so that if you move to a cloud vision API or pure handwritten model later, 
 * you just replace the internals of this function.
 */
export const performOCR = async (imagePath) => {
  try {
    const { data: { text } } = await Tesseract.recognize(
      imagePath,
      'eng',
      {
        // Optional logger if we want to trace progress
        // logger: m => console.log(m)
      }
    );
    return text || '[No text detected by OCR]';
  } catch (err) {
    console.error('OCR Error:', err);
    throw new Error('OCR text extraction failed');
  }
};
