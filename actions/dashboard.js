"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-flash" });

export const generateAIInsights = async (industry) => {
    const prompt = `
          Analyze the current state of the ${industry} industry in Pakistan and provide insights in ONLY the following JSON format without any additional notes or explanations:
          {
            "salaryRanges": [
              { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
            ],
            "growthRate": number,
            "demandLevel": "High" | "Medium" | "Low",
            "topSkills": ["skill1", "skill2"],
            "marketOutlook": "Positive" | "Neutral" | "Negative",
            "keyTrends": ["trend1", "trend2"],
            "recommendedSkills": ["skill1", "skill2"]
          }
          
          IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
          1. Context: Focus strictly on the Pakistani job market.
          2. Salary: All numbers must be in PKR (Pakistani Rupee) and represent a MONTHLY salary.
          3. Roles: Include at least 5 common roles.
          4. Trends: Include at least 5 key trends relevant to Pakistan's economy.
          5. Growth Rate: Estimate the annual growth rate as a percentage for Pakistan.
          6. Skills: Return at least 5 key skills. Each skill must be CONCISE (maximum 2-3 words). Do not list tools in parentheses.
          
        `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

    return JSON.parse(cleanedText);
};

export async function getIndustryInsights() {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: { clerkUserId: userId },
        include: {
            industryInsight: true,
        },
    });

    if (!user) throw new Error("User not found");

    // Check if user has selected an industry
    if (!user.industry) throw new Error("User has not selected an industry");

    // If no insights exist, generate them
    if (!user.industryInsight) {
        const insights = await generateAIInsights(user.industry);

        const industryInsight = await db.industryInsight.create({
            data: {
                industry: user.industry,
                ...insights,
                nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        return industryInsight;
    }

    // Check if insights need updating (every 7 days)
    if (Date.now() > new Date(user.industryInsight.nextUpdate).getTime()) {
        const insights = await generateAIInsights(user.industry);

        const updatedInsight = await db.industryInsight.update({
            where: { id: user.industryInsight.id },
            data: {
                ...insights,
                lastUpdated: new Date(),
                nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        return updatedInsight;
    }

    return user.industryInsight;
}
