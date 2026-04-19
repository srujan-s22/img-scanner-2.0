import { generateLLMResponse } from './llmService.js';

export const analyzeMedicalReport = async (extractedText) => {
  if (!extractedText || extractedText.trim().length < 5) {
    throw new Error('Not enough text was extracted to analyze.');
  }

  // Truncate to avoid blowing up the LLM's context window (approx 3000-4000 tokens)
  const truncatedText = extractedText.substring(0, 12000);

  const prompt = `
You are a helpful medical assistant aiming to simplify complex medical reports for a patient. 
CRITICAL RULE: Do NOT diagnose or prescribe anything. Maintain a safe, neutral tone. Always add a reminder to consult a real doctor.

Based ONLY on the following extracted text from a medical report, generate a structured analysis.
Return your output EXCLUSIVELY as a raw JSON object with the following EXACT structure (do not include \`\`\`json blocks or other text):
{
  "summary": "A simple plain-English explanation of what this report is broadly measuring.",
  "findings": [
    { "label": "Test/Item Name", "value": "Result Value", "status": "high, low, or normal", "note": "Brief plain-text context" }
  ],
  "warnings": ["General safe next-step guidance", "Always consult your doctor reminder"]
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
      findings: parsed.findings || [],
      warnings: parsed.warnings || ['Consult your healthcare provider regarding these results.'],
      rawModelOutput: responseText
    };
  } catch (error) {
    console.error('Failed to parse Medical LLM output:', responseText);
    throw new Error('AI output parsing failed. The model did not return valid JSON.');
  }
};
