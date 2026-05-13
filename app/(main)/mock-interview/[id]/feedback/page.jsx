
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getFeedback, getInterview } from "@/actions/mock-interview";
import { Button } from "@/components/ui/button";
import { auth } from "@clerk/nextjs/server";

const FeedbackPage = async ({ params }) => {
    const { id } = await params;
    const { userId } = await auth();

    const interview = await getInterview(id);
    if (!interview) redirect("/mock-interview");

    const feedback = await getFeedback(id);

    return (
        <section className="container mx-auto py-12 max-w-5xl space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-semibold tracking-wide uppercase">
                    Feedback Report
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-center tracking-tight text-foreground">
                    <span className="capitalize text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">{interview.role}</span> Interview Analysis
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mx-auto">
                {/* Overall Impression */}
                <div className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-card/40 border border-border shadow-lg backdrop-blur-xl group hover:border-primary/50 transition-all duration-300">
                    <div className="p-4 rounded-full bg-yellow-500/10 mb-4 group-hover:scale-110 transition-transform">
                        <Image src="/star.svg" width={32} height={32} alt="star" className="filter drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
                    </div>
                    <p className="text-muted-foreground font-medium mb-1">Overall Impression</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-yellow-400 to-yellow-600">
                            {feedback?.totalScore}
                        </span>
                        <span className="text-2xl font-bold text-muted-foreground">/100</span>
                    </div>
                </div>

                {/* Date */}
                <div className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-card/40 border border-border shadow-lg backdrop-blur-xl group hover:border-primary/50 transition-all duration-300">
                    <div className="p-4 rounded-full bg-primary/10 mb-4 group-hover:scale-110 transition-transform">
                        <Image src="/calendar.svg" width={32} height={32} alt="calendar" className="opacity-80" />
                    </div>
                    <p className="text-muted-foreground font-medium mb-2">Session Date</p>
                    <p className="text-xl font-bold text-foreground text-center">
                        {feedback?.createdAt
                            ? format(new Date(feedback.createdAt), "MMM d, yyyy")
                            : "N/A"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        {feedback?.createdAt
                            ? format(new Date(feedback.createdAt), "h:mm a")
                            : ""}
                    </p>
                </div>
            </div>

            <hr className="border-border/50" />

            <div className="relative overflow-hidden bg-primary/5 p-8 rounded-[2rem] border border-primary/20 shadow-inner">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-3 text-foreground">
                    <span className="p-2 rounded-xl bg-primary/20 text-primary">📝</span>
                    Final Assessment
                </h2>
                <p className="text-lg text-foreground/80 leading-relaxed relative z-10">{feedback?.finalAssessment}</p>
            </div>

            {/* Interview Breakdown */}
            <div className="space-y-8">
                <div className="flex flex-col gap-2">
                    <h2 className="text-3xl font-bold tracking-tight">Performance Breakdown</h2>
                    <p className="text-muted-foreground">Detailed scores across different evaluation matrix</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    {feedback?.categoryScores?.map((category, index) => (
                        <div key={index} className="bg-card/30 p-6 rounded-[1.5rem] border border-border shadow-md hover:shadow-lg transition-shadow relative overflow-hidden group">
                            <div className={`absolute top-0 left-0 w-1.5 h-full ${
                                category.score >= 80 ? "bg-green-500" :
                                    category.score >= 60 ? "bg-yellow-500" :
                                        "bg-red-500"
                            }`} />
                            <div className="flex justify-between items-start mb-4">
                                <p className="font-bold text-xl text-foreground">
                                    {category.name}
                                </p>
                                <div className={`flex flex-col items-end`}>
                                    <span className={`font-extrabold text-2xl ${
                                        category.score >= 80 ? "text-green-500" :
                                            category.score >= 60 ? "text-yellow-500" :
                                                "text-red-500"
                                    }`}>
                                        {category.score}
                                    </span>
                                    <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Score</span>
                                </div>
                            </div>
                            <p className="text-base text-muted-foreground leading-relaxed">{category.comment}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2 pt-4">
                <div className="flex flex-col gap-6 bg-gradient-to-br from-green-500/10 to-transparent p-8 rounded-[2rem] border border-green-500/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-green-400 dark:from-green-400 dark:to-green-300 flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-green-500/20 text-green-500 text-xl">💡</span>
                        Strengths
                    </h3>
                    <ul className="space-y-4 relative z-10">
                        {feedback?.strengths?.map((strength, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <div className="mt-1.5 size-2 rounded-full bg-green-500 shrink-0 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                                <span className="text-foreground/90 font-medium leading-relaxed">{strength}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex flex-col gap-6 bg-gradient-to-br from-red-500/10 to-transparent p-8 rounded-[2rem] border border-red-500/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-400 dark:from-red-400 dark:to-red-300 flex items-center gap-3">
                        <span className="p-2 rounded-xl bg-red-500/20 text-red-500 text-xl">🎯</span>
                        Areas to Improve
                    </h3>
                    <ul className="space-y-4 relative z-10">
                        {feedback?.areasForImprovement?.map((area, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <div className="mt-1.5 size-2 rounded-full bg-red-500 shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                                <span className="text-foreground/90 font-medium leading-relaxed">{area}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row w-full justify-center items-center gap-4 pt-10 pb-10">
                <Link href="/mock-interview" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-64 py-6 rounded-full font-bold text-lg hover:bg-muted/50 border-2">
                        Back to Dashboard
                    </Button>
                </Link>

                <Link href={`/mock-interview/${id}`} className="w-full sm:w-auto">
                    <Button className="w-full sm:w-64 py-6 rounded-full font-bold text-lg shadow-[0_0_30px_-5px_rgba(var(--primary),0.5)] hover:scale-105 active:scale-95 transition-all duration-300 relative overflow-hidden group">
                        <span className="relative z-10">Retake Interview</span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    </Button>
                </Link>
            </div>
        </section>
    );
};

export default FeedbackPage;
