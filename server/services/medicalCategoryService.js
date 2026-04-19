export const detectMedicalCategory = (findings, warnings) => {
  const allText = JSON.stringify(findings || []).toLowerCase() + ' ' + JSON.stringify(warnings || []).toLowerCase();

  let category = 'general';
  let urgencyLevel = 'normal';
  let reason = 'General checkup or standard review based on standard laboratory values.';

  // Check urgency
  if (allText.match(/(critical|severe|urgent|immediate|extremely high|extremely low|emergency)/)) {
    urgencyLevel = 'high';
  }

  // Check specific categories
  if (allText.match(/(heart|cholesterol|lipid|bp|blood pressure|ldl|hdl|troponin|cardiac|ecg)/)) {
    category = 'cardiology';
    reason = 'Recommended because findings indicate cardiovascular or lipid profile elements that need specialized review.';
  } else if (allText.match(/(sugar|glucose|a1c|diabetes|thyroid|tsh|insulin)/)) {
    category = 'endocrinology';
    reason = 'Recommended because findings suggest metabolic, blood sugar, or endocrine-related markers.';
  } else if (allText.match(/(kidney|renal|creatinine|gfr|bun|urine)/)) {
    category = 'nephrology';
    reason = 'Recommended because findings involve renal function or kidney-related markers.';
  } else if (allText.match(/(liver|ast|alt|bilirubin|hepatic)/)) {
    category = 'hepatology';
    reason = 'Recommended because findings relate to liver function and transaminases.';
  } else if (allText.match(/(wbc|crp|inflammation|infection|bacteria)/)) {
    if (urgencyLevel === 'high') {
      category = 'emergency';
      reason = 'Immediate medical attention may be needed due to signs of severe infection or acute inflammation.';
    } else {
      category = 'general';
      reason = 'Recommended a general practitioner to review signs of mild inflammation or immune response.';
    }
  }

  if (urgencyLevel === 'high' && category !== 'emergency') {
    reason += ' Please prioritize visiting an emergency room or immediate care clinic due to critical values.';
  }

  return {
    recommendedCategory: category,
    reason,
    urgencyLevel
  };
};
