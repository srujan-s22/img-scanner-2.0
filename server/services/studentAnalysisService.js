import { generateLLMResponse } from './llmService.js';

export const analyzeStudentNotes = async (extractedText) => {
  // If the OCR extraction was empty or too small, fail fast
  if (!extractedText || extractedText.trim().length < 5) {
    throw new Error('Not enough text was extracted to analyze.');
  }

  // Truncate to avoid blowing up the LLM's context window (approx 3000-4000 tokens)
  const truncatedText = extractedText.substring(0, 12000);

  const prompt = `
You are an expert tutor helping a student. Based ONLY on the following extracted text from their notes, generate a structured study guide. 

Return your output EXCLUSIVELY as a raw JSON object string with the following EXACT format (do not include markdown formatting like \`\`\`json, just return the raw braces):
{
  "summary": "A concise 2-3 sentence overview of the main topics.",
  "keyPoints": ["Important point 1", "Important point 2", "Important point 3"],
  "questions": ["Likely short exam question 1?", "Likely exam question 2?", "Likely exam question 3?"]
}

Extracted text:
"""
${truncatedText}
"""
`;

  const responseText = await generateLLMResponse(prompt);
  
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON object found");
    const cleanJsonString = jsonMatch[0];

    const parsed = JSON.parse(cleanJsonString);
    return {
      success: true,
      summary: parsed.summary,
      keyPoints: parsed.keyPoints || [],
      questions: parsed.questions || [],
      rawModelOutput: responseText
    };
  } catch (error) {
    console.error('Failed to parse Student LLM output:', responseText);
    throw new Error('AI output parsing failed. The model did not return valid JSON.');
  }
};
