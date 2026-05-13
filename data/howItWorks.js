import { UserPlus, FileEdit, Users, LineChart } from "lucide-react";

export const howItWorks = [
  {
    title: "Personalized Onboarding",
    description: "Provide your background and career goals to receive AI-powered guidance tailored to your industry and expertise.",
    icon: <UserPlus className="w-8 h-8 text-primary" />,
  },
  {
    title: "Create Career Documents",
    description: "Generate professional, ATS-optimized resumes and impactful cover letters with AI assistance.",
    icon: <FileEdit className="w-8 h-8 text-primary" />,
  },
  {
    title: "AI-Powered Interview Prep",
    description: "Practice mock interviews with our AI voice agent, receive instant feedback, and build confidence for real interviews.",
    icon: <Users className="w-8 h-8 text-primary" />,
  },
  {
    title: "Track Your Growth",
    description: "Monitor your performance and progress with detailed analytics to identify strengths and areas for improvement.",
    icon: <LineChart className="w-8 h-8 text-primary" />,
  },
];
