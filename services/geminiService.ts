import { GoogleGenAI, Type } from "@google/genai";
import { JobDetails } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const jobDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        skills: {
            type: Type.ARRAY,
            description: "A list of key skills, technologies, or qualifications required for the job. Should be concise.",
            items: { type: Type.STRING }
        },
        experience: {
            type: Type.STRING,
            description: "A brief summary of the required years of experience (e.g., '5+ years', '3-5 years')."
        },
        education: {
            type: Type.STRING,
            description: "The minimum or preferred educational background (e.g., 'B.S. in Computer Science', 'Master's degree preferred')."
        }
    },
    required: ["skills", "experience", "education"]
};

export async function extractJobDetails(jobDescription: string): Promise<JobDetails> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze the following job description and extract the key requirements. Focus on skills, years of experience, and education. \n\n---JOB DESCRIPTION---\n${jobDescription}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: jobDetailsSchema
            },
        });

        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        if (
            !parsedJson ||
            !Array.isArray(parsedJson.skills) ||
            typeof parsedJson.experience !== 'string' ||
            typeof parsedJson.education !== 'string'
        ) {
            throw new Error("Invalid data structure received from AI.");
        }

        return parsedJson as JobDetails;

    } catch (error) {
        console.error("Error extracting job details:", error);
        throw new Error("Failed to analyze the job description. Please check the input and try again.");
    }
}

export async function summarizeResume(resumeText: string): Promise<string> {
    if (!resumeText.trim()) {
        return "";
    }

    try {
        const prompt = `Analyze the following resume text and summarize the key professional qualifications, skills, and experiences.
        The output should be a concise, single paragraph of about 3-4 sentences.
        This summary will be used to pre-fill a qualifications section for a job application referral request.
        Focus on information that highlights the person's professional strengths and top skills.

        ---RESUME TEXT---
        ${resumeText}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text.trim();
    } catch (error) {
        console.error("Error summarizing resume:", error);
        // Fail gracefully to not interrupt the user flow
        return "";
    }
}


export async function generateReferralMessage(jobUrl: string, details: JobDetails, userProfile: string): Promise<string> {
    const prompt = `
        You are an expert career coach writing a referral request message for LinkedIn. Your tone should be professional, concise, and respectful.
        
        **Task:** Generate a personalized message to ask for a job referral.

        **Context:**
        - **Job URL:** ${jobUrl}
        - **Key Job Requirements:**
            - Skills: ${details.skills.join(', ')}
            - Experience: ${details.experience}
            - Education: ${details.education}
        - **My Profile Summary/Key Qualifications (from my resume):**
            - ${userProfile}

        **Instructions:**
        1.  Start with a polite and friendly greeting.
        2.  Briefly state the purpose of the message: you're interested in a specific role at their company.
        3.  Mention the specific job by title (if available in the URL/context) and include the URL.
        4.  Subtly connect your qualifications (from the user profile summary) to the key job requirements. Do not just list your skills; show how they align.
        5.  Clearly and politely ask if they would be willing to provide a referral.
        6.  Offer to provide more information (like a resume) and thank them for their time and consideration.
        7.  Keep the entire message under 150 words.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating referral message:", error);
        throw new Error("Failed to generate the referral message. Please try again.");
    }
}

export async function fetchJobDescriptionFromUrl(jobUrl: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please act as a web scraper. Go to the following URL and extract the full text of the job description. Return ONLY the raw text of the job description. If you cannot find a job description, or if the content is clearly not a job posting (e.g., a blog post, a company's homepage), return the exact string "[FETCH_FAILED]". Do not return any other text, summaries, or commentary. URL: ${jobUrl}`,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });
        
        const text = response.text.trim();
        if (!text || text.includes("[FETCH_FAILED]")) {
            throw new Error("Could not find a valid job description at the provided URL. Please paste it manually.");
        }
        return text;
    } catch (error) {
        console.error("Error fetching job description:", error);
        throw new Error("Failed to fetch the job description from the URL. The site may be blocking automated access or the URL is incorrect. Please paste it manually.");
    }
}

async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string; } }> {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: {
            data: await base64EncodedDataPromise,
            mimeType: file.type
        }
    };
}

export async function extractTextFromPdf(pdfFile: File): Promise<string> {
    if (pdfFile.type !== 'application/pdf') {
        throw new Error("Uploaded file is not a PDF.");
    }
    try {
        const pdfPart = await fileToGenerativePart(pdfFile);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { text: "Extract all the text from this resume PDF. Return only the raw text content, preserving formatting like line breaks where possible. Do not add any commentary or summary." },
                    pdfPart
                ]
            }
        });

        return response.text.trim();
    } catch (error) {
        console.error("Error extracting text from PDF:", error);
        throw new Error("Failed to parse the PDF file. Please try pasting the content manually.");
    }
}