import { processDocument } from '../services/extractionService.js';
import { analyzeStudentNotes } from '../services/studentAnalysisService.js';
import { analyzeMedicalReport } from '../services/medicalAnalysisService.js';
import { detectMedicalCategory } from '../services/medicalCategoryService.js';
import fs from 'fs';

function cleanupFile(filePath) {
  try { if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
}

export const handleStudentUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    // 1. Extract text
    const result = await processDocument(req.file.path, req.file.mimetype);

    // 2. Guard against empty extraction
    if (!result.cleanedText || result.cleanedText.trim().length < 10) {
      cleanupFile(req.file.path);
      return res.json({
        success: true,
        module: 'student',
        fileName: req.file.originalname,
        extractedText: result.rawText,
        cleanedText: result.cleanedText || '',
        metadata: result.metadata,
        summary: 'The document could not be read clearly. The extracted text was too short for meaningful analysis.',
        keyPoints: [],
        questions: [],
        rawModelOutput: '',
        message: 'Not enough text extracted for AI analysis.',
      });
    }

    // 3. AI analysis — wrapped so it degrades gracefully
    let aiResult;
    try {
      aiResult = await analyzeStudentNotes(result.cleanedText);
    } catch (aiErr) {
      console.error('AI analysis failed for student upload:', aiErr.message);
      aiResult = {
        success: false,
        summary: 'AI analysis could not be completed: ' + aiErr.message,
        keyPoints: [],
        questions: [],
        rawModelOutput: '',
      };
    }

    cleanupFile(req.file.path);

    res.json({
      success: true,
      module: 'student',
      fileName: req.file.originalname,
      extractedText: result.rawText,
      cleanedText: result.cleanedText,
      metadata: result.metadata,
      ...aiResult,
      message: 'Student document analyzed successfully',
    });
  } catch (err) {
    cleanupFile(req.file?.path);
    next(err);
  }
};

export const handleMedicalUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    // 1. Extract text
    const result = await processDocument(req.file.path, req.file.mimetype);

    // 2. Guard against empty extraction
    if (!result.cleanedText || result.cleanedText.trim().length < 10) {
      cleanupFile(req.file.path);
      return res.json({
        success: true,
        module: 'medical',
        fileName: req.file.originalname,
        extractedText: result.rawText,
        cleanedText: result.cleanedText || '',
        metadata: result.metadata,
        summary: 'The document could not be read clearly. The extracted text was too short for meaningful analysis.',
        findings: [],
        warnings: ['Please try uploading a clearer image or typed PDF.'],
        rawModelOutput: '',
        recommendation: { recommendedCategory: 'general', reason: 'Not enough data to determine a category.', urgencyLevel: 'normal' },
        message: 'Not enough text extracted for AI analysis.',
      });
    }

    // 3. AI analysis — wrapped so it degrades gracefully
    let aiResult;
    try {
      aiResult = await analyzeMedicalReport(result.cleanedText);
    } catch (aiErr) {
      console.error('AI analysis failed for medical upload:', aiErr.message);
      aiResult = {
        success: false,
        summary: 'AI analysis could not be completed: ' + aiErr.message,
        findings: [],
        warnings: ['AI processing failed. Please ensure Ollama is running.'],
        rawModelOutput: '',
      };
    }

    const recommendation = detectMedicalCategory(
      aiResult.findings || [],
      aiResult.warnings || [],
    );

    cleanupFile(req.file.path);

    res.json({
      success: true,
      module: 'medical',
      fileName: req.file.originalname,
      extractedText: result.rawText,
      cleanedText: result.cleanedText,
      metadata: result.metadata,
      ...aiResult,
      recommendation,
      message: 'Medical document analyzed successfully',
    });
  } catch (err) {
    cleanupFile(req.file?.path);
    next(err);
  }
};
