import { getAssessments } from "@/actions/interview";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performance-chart";
import QuizList from "./_components/quiz-list";


export default async function InterviewPrepPage() {
    const assessments = await getAssessments();

    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="space-y-4">
                        <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                            Skill Assessment
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium max-w-2xl leading-relaxed">
                            Track your professional growth, review performance, and sharpen your skills with AI-driven insights
                        </p>
                    </div>
                </div>

            <div className="space-y-10">
                <StatsCards assessments={assessments} />
                
                <div className="grid grid-cols-1 gap-10">
                    <PerformanceChart assessments={assessments} />
                    <QuizList assessments={assessments} />
                </div>
                </div>
            </div>
        </div>
    );
}
