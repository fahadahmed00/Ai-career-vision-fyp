import { Brain, Target, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StatsCards({ assessments }) {
    const getAverageScore = () => {
        if (!assessments?.length) return 0;
        const total = assessments.reduce(
            (sum, assessment) => sum + assessment.quizScore,
            0
        );
        return (total / assessments.length).toFixed(1);
    };

    const getLatestAssessment = () => {
        if (!assessments?.length) return null;
        return assessments[0];
    };

    const getTotalQuestions = () => {
        if (!assessments?.length) return 0;
        return assessments.reduce(
            (sum, assessment) => sum + assessment.questions.length,
            0
        );
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
                { 
                    label: "Average Accuracy", 
                    value: `${getAverageScore()}%`, 
                    icon: Trophy, 
                    color: "text-amber-500", 
                    bg: "bg-amber-500/10",
                    desc: "Consistency across all sessions",
                    delay: "delay-100"
                },
                { 
                    label: "Practical Exposure", 
                    value: getTotalQuestions(), 
                    icon: Brain, 
                    color: "text-blue-500", 
                    bg: "bg-blue-500/10",
                    desc: "Total questions answered",
                    delay: "delay-200"
                },
                { 
                    label: "Latest Performance", 
                    value: `${getLatestAssessment()?.quizScore.toFixed(1) || 0}%`, 
                    icon: Target, 
                    color: "text-primary", 
                    bg: "bg-primary/10",
                    desc: "Most recent assessment score",
                    delay: "delay-300"
                }
            ].map((stat, idx) => (
                <Card 
                    key={idx} 
                    className={`bg-card/40 backdrop-blur-xl border-white/10 shadow-lg rounded-[2rem] overflow-hidden group hover:border-primary/30 transition-all duration-500 animate-in fade-in slide-in-from-bottom-8 ${stat.delay}`}
                >
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <CardTitle className="text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase opacity-70">
                            {stat.label}
                        </CardTitle>
                        <div className={`p-2.5 rounded-2xl transition-all ${stat.bg} group-hover:scale-110 group-hover:rotate-6 duration-500`}>
                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black tracking-tight mb-1">
                            {stat.value}
                        </div>
                        <p className="text-xs text-muted-foreground font-medium opacity-60">
                            {stat.desc}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
