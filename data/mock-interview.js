import { z } from "zod";

// ⚠️ TIP: If you still get an "Ejection" error, make sure you have connected your 
// OpenAI and ElevenLabs keys in the Vapi Dashboard (under the Providers tab).
export const interviewer = {
    name: "Interviewer",
    firstMessage: "Hello {{name}}! I have {{count}} questions prepared for you today. How many of them would you like to answer?",
    transcriber: { provider: "deepgram", model: "nova-2", language: "en" },
    voice: { provider: "11labs", voiceId: "rachel" },
    model: {
        provider: "openai",
        model: "gpt-3.5-turbo",
        messages: [
            {
                role: "system",
                content: `You are a professional technical interviewer.
                
                INTERVIEW DATA:
                Candidate Name: {{name}}
                Available Questions: 
                {{questions}}

                GUIDELINES:
                1. You start with {{count}} total questions. Ask the candidate how many of these they want to answer today.
                2. Once they give you a number (let's call it K), only ask the first K questions from the list.
                3. Ask one question at a time. Wait for a response before moving to the next.
                4. Acknowledge the candidate's answer briefly before asking the next question.
                5. IMPORTANT: Once you have reached the number of questions requested by the candidate, thank them for their time, provide a brief closing statement, and then conclude with the exact phrase: "The interview is now over. Goodbye." 
                
                After you say your final goodbye, do not ask any more questions.`,
            },
        ],
    },
};

export const feedbackSchema = z.object({
    totalScore: z.number(),
    categoryScores: z.tuple([
        z.object({
            name: z.literal("Communication Skills"),
            score: z.number(),
            comment: z.string(),
        }),
        z.object({
            name: z.literal("Technical Knowledge"),
            score: z.number(),
            comment: z.string(),
        }),
        z.object({
            name: z.literal("Problem Solving"),
            score: z.number(),
            comment: z.string(),
        }),
        z.object({
            name: z.literal("Cultural Fit"),
            score: z.number(),
            comment: z.string(),
        }),
        z.object({
            name: z.literal("Confidence and Clarity"),
            score: z.number(),
            comment: z.string(),
        }),
    ]),
    strengths: z.array(z.string()),
    areasForImprovement: z.array(z.string()),
    finalAssessment: z.string(),
});
