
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
        
        // Basic validation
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

export async function summarizeProfileFromUrl(linkedinUrl: string): Promise<string> {
    if (!linkedinUrl) {
        return "";
    }
    try {
        // Basic validation to prevent unnecessary API calls
        new URL(linkedinUrl);
    } catch {
        console.warn("Invalid LinkedIn URL provided:", linkedinUrl);
        return "";
    }

    try {
        const prompt = `Using Google Search, find the public LinkedIn profile at ${linkedinUrl}.
        Summarize the key professional qualifications, skills, and experiences into a concise, single paragraph of about 3-4 sentences.
        This summary will be used to pre-fill a qualifications section for a job application referral request.
        Focus on information that highlights their professional strengths.
        If the profile is not publicly accessible or you cannot find relevant information, return an empty string.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        // NOTE: Per guidelines, grounding sources are available in response.candidates?.[0]?.groundingMetadata?.groundingChunks
        // but are not displayed here to keep the UI focused on the primary task of message generation.

        return response.text.trim();
    } catch (error) {
        console.error("Error summarizing LinkedIn profile:", error);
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
        - **My Profile Summary/Key Qualifications:**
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
