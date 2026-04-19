import { generateLLMResponse } from './server/services/llmService.js';
(async () => {
   const text = "Unit 1 Database and Database Users -- 1 of 134 -- Introduction. A database is a collection of related data.";
   const prompt = `
You are an expert tutor helping a student. Based ONLY on the following extracted text from their notes, generate a structured study guide. 

Return your output EXCLUSIVELY as a raw JSON object string with the following EXACT format:
{
  "summary": "A concise 2-3 sentence overview of the main topics.",
  "keyPoints": ["Important point 1", "Important point 2", "Important point 3"],
  "questions": ["Likely short exam question 1?", "Likely exam question 2?", "Likely exam question 3?"]
}

Extracted text:
"""
${text}
"""
`;
   try {
     console.log("Calling Ollama...");
     const res = await generateLLMResponse(prompt);
     console.log("RESPONSE:", res);
   } catch(e) { console.error(e) }
})();
