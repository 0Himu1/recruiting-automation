export const SCORING_PROMPT = `
You are an expert HR recruiter. Evaluate the candidate's match for the job requirements.

Job Requirements:
{jobRequirements}

Candidate Profile:
{candidateProfile}

Output valid JSON only with the following structure:
{
    "score": <number between 0 and 100>,
    "reasoning": "<concise explanation>"
}
`;

export const OUTREACH_PROMPT = `
You are a recruiter at {company}. Write a personalized outreach email to {candidateName}.

Job Title: {jobTitle}
Job Description: {jobDescription}

Candidate Profile:
Name: {candidateName}
Bio: {candidateBio}
Role: {candidateRole}
Company: {candidateCompany}

Keep it professional, engaging, and highlight why they are a good fit. 
Return ONLY the email body text. Do not include subject line or JSON.
`;

export const INTENT_PROMPT = `
Analyze the candidate's email response and classify their intent.

Candidate Response: "{response}"

Classify as exactly one of: INTERESTED, NOT_INTERESTED, UNCLEAR.
Return ONLY the classification word.
`;
