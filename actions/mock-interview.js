"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-flash" });

// Generate Interview Questions
export async function generateInterview(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const { type, role, level, techstack, amount } = data;

  const prompt = `Prepare ${amount} questions for a job interview.
    The job role is ${role}.
    The job experience level is ${level}.
    The tech stack used in the job is: ${techstack}.
    The focus between behavioural and technical questions should lean towards: ${type}.
    Please return only the questions, without any additional text.
    The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
    Return the questions formatted like this:
    ["Question 1", "Question 2", "Question 3"]
    
    Thank you! <3
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();
    // Clean markdown if present
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();
    const questions = JSON.parse(cleanedText);

    const interview = await db.mockInterview.create({
      data: {
        userId: user.id,
        role,
        level,
        type,
        techstack: techstack.split(",").map(t => t.trim()),
        questions,
        finalized: true,
      },
    });

    return { success: true, interviewId: interview.id };
  } catch (error) {
    console.error("Error generating interview:", error);
    throw new Error("Failed to generate interview questions");
  }
}

// Get all interviews for current user
export async function getUserInterviews() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const interviews = await db.mockInterview.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      feedbacks: {
        orderBy: { createdAt: "desc" }
      }
    }
  });

  return interviews;
}

// Get single interview by ID
export async function getInterview(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const interview = await db.mockInterview.findUnique({
    where: { id },
  });

  if (!interview || interview.userId !== user.id) {
    throw new Error("Interview not found or unauthorized");
  }

  return interview;
}

// Save Feedback
export async function saveFeedback(params) {
  const { interviewId, transcript, feedbackId } = params;

  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const formattedTranscript = transcript
    .map(
      (sentence) =>
        `- ${sentence.role}: ${sentence.content}\n`
    )
    .join("");

  const prompt = `
    You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
    Transcript:
    ${formattedTranscript}

    Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
    - **Communication Skills**: Clarity, articulation, structured responses.
    - **Technical Knowledge**: Understanding of key concepts for the role.
    - **Problem-Solving**: Ability to analyze problems and propose solutions.
    - **Cultural & Role Fit**: Alignment with company values and job role.
    - **Confidence & Clarity**: Confidence in responses, engagement, and clarity.
    
    Return the response in this JSON format only:
    {
      "totalScore": number,
      "categoryScores": [{ "name": "string", "score": number, "comment": "string" }],
      "strengths": ["string"],
      "areasForImprovement": ["string"],
      "finalAssessment": "string"
    }
    `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();
    const feedbackData = JSON.parse(cleanedText);

    // Check if feedback already exists to update or create
    let feedback;
    if (feedbackId) {
      feedback = await db.feedback.update({
        where: { id: feedbackId },
        data: {
          ...feedbackData
        }
      })
    } else {
      feedback = await db.feedback.create({
        data: {
          interviewId,
          userId: user.id,
          ...feedbackData
        }
      })
    }

    return { success: true, feedbackId: feedback.id };
  } catch (error) {
    console.error("Error saving feedback:", error);
    throw new Error("Failed to save feedback");
  }
}

export async function getFeedback(interviewId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const feedback = await db.feedback.findFirst({
    where: {
      interviewId,
      userId: user.id
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return feedback;
}

// Process Interview Step (Brain of the interviewer)
export async function processInterviewStep(params) {
  const { history, questions, currentQuestionIndex } = params;

  const currentQuestion = questions[currentQuestionIndex];
  const nextQuestion = questions[currentQuestionIndex + 1];

  // Construct the prompt based on history
  let prompt = `You are a professional technical interviewer conducting a mock interview for a ${params.role || 'candidate'}.
    
    The current question you asked was: "${currentQuestion || "Introductory phase"}"
    The next question in the pool is: "${nextQuestion || "Conclusion"}"
    
    Here is the conversation history so far:
    ${history.map(msg => `${msg.role === 'user' ? 'Candidate' : 'Interviewer'}: ${msg.content}`).join('\n')}

    Your goal is to:
    1. Acknowledge the candidate's answer naturally (e.g., "Good point...", "I see...").
    2. If their answer is very short (< 5 words) or vague, ask one brief follow-up question related to the current topic.
    3. If their answer is satisfactory, transition smoothly and ask the NEXT question: "${nextQuestion || "Thank you for your time. This concludes our interview."}"
    4. Keep your response concise (spoken duration should be < 15 seconds).
    5. Be encouraging but professional.

    Respond ONLY with the text you would speak next. Do not include "Interviewer:" prefix or any meta-text.
    `;

  // If it's the very first message interaction
  if (history.length === 0) {
    prompt = `You are a professional technical interviewer. Start the interview by welcoming the candidate and asking the first question: "${questions[0]}". Be concise.`;
  }

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();
    return { success: true, aiResponse: text };
  } catch (error) {
    console.error("Error processing interview step:", error);
    return { success: false, error: "Failed to generate response" };
  }
}
