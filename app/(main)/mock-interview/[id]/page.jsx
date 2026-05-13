
import { getInterview } from "@/actions/mock-interview";
import { redirect } from "next/navigation";
import Agent from "../_components/agent";
import { currentUser } from "@clerk/nextjs/server";

export default async function InterviewSessionPage({ params }) {
    const { id } = await params;
    const user = await currentUser();

    if (!user) redirect("/sign-in");

    const interview = await getInterview(id);

    if (!interview) {
        redirect("/mock-interview");
    }

    return (
        <div className="container mx-auto py-10">
            <h1 className="text-3xl font-bold mb-8 capitalize text-center gradient-title">
                {interview.role} Interview
            </h1>

            <div className="w-full">
                <Agent
                    userName={user.fullName || user.firstName || "Candidate"}
                    userId={user.id}
                    interviewId={interview.id}
                    questions={interview.questions}
                    // The source implementation used `type` to distinguish between generate and interview
                    // Here we are always in interview mode
                    type="interview"
                />
            </div>
        </div>
    );
}
