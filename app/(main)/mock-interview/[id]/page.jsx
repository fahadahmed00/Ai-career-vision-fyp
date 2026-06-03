
import { getInterview } from "@/actions/mock-interview";
import { redirect } from "next/navigation";
import Agent from "../_components/agent";
import { currentUser } from "@clerk/nextjs/server";
import { AlertCircle, Zap } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default async function InterviewSessionPage({ params }) {
    const { id } = await params;
    const user = await currentUser();

    if (!user) redirect("/sign-in");

    const interview = await getInterview(id);

    if (!interview) {
        redirect("/mock-interview");
    }

    const isNearingLimit = interview.attemptCount >= 2 && !interview.isPremium;

    return (
        <div className="container mx-auto py-10">
            <h1 className="text-3xl font-bold mb-8 capitalize text-center gradient-title">
                {interview.role} Interview
            </h1>

            {/* Premium Status Alert */}
            {interview.isPremium ? (
                <Alert className="mb-6 border-green-500/30 bg-green-500/10">
                    <Zap className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-600">
                        Premium unlocked! Enjoy unlimited interview attempts.
                    </AlertDescription>
                </Alert>
            ) : (
                <Alert className={`mb-6 ${isNearingLimit ? "border-amber-500/30 bg-amber-500/10" : "border-blue-500/30 bg-blue-500/10"}`}>
                    <AlertCircle className={`h-4 w-4 ${isNearingLimit ? "text-amber-600" : "text-blue-600"}`} />
                    <AlertDescription className={isNearingLimit ? "text-amber-600" : "text-blue-600"}>
                        {isNearingLimit 
                            ? "You've used all free attempts. Unlock premium with JazzCash, EasyPaisa, or Visa!" 
                            : `Free attempts used: ${interview.attemptCount || 0} of 2`}
                    </AlertDescription>
                </Alert>
            )}

            <div className="w-full">
                <Agent
                    userName={user.fullName || user.firstName || "Candidate"}
                    userId={user.id}
                    interviewId={interview.id}
                    questions={interview.questions}
                    type="interview"
                />
            </div>
        </div>
    );
}
