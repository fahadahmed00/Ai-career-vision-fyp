"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Trophy } from "lucide-react";
import QuizResult from "./quiz-result";

export default function QuizList({ assessments }) {
    const router = useRouter();
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    return (
        <>
            <Card className="bg-card/20 backdrop-blur-xl border-white/10 shadow-2xl rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-12 delay-700 duration-1000">
                <CardHeader className="pb-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div>
                            <CardTitle className="text-3xl font-black">
                                Assessment History
                            </CardTitle>
                            <CardDescription className="text-base font-medium text-muted-foreground/80 mt-1">
                                Detailed record of your past performance and improvement tracks
                            </CardDescription>
                        </div>
                        <Button 
                            onClick={() => router.push("/interview/mock")}
                            className="rounded-full px-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-tight shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:scale-105 transition-all duration-300"
                        >
                            Start New Assessment
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-4">
                        {assessments?.map((assessment, i) => (
                            <Card
                                key={assessment.id}
                                className="group relative cursor-pointer bg-white/5 border-white/5 hover:bg-white/10 hover:border-primary/30 transition-all duration-500 rounded-2xl overflow-hidden"
                                onClick={() => setSelectedQuiz(assessment)}
                            >
                                <div className="absolute inset-y-0 left-0 w-1.5 bg-primary/20 group-hover:bg-primary transition-colors duration-500" />
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary bg-primary/5 px-2 py-0">
                                                    Quiz #{i + 1}
                                                </Badge>
                                                <span className="text-xs font-bold text-muted-foreground/60 uppercase tracking-tight">
                                                    {format(new Date(assessment.createdAt), "MMM dd, yyyy • h:mm a")}
                                                </span>
                                            </div>
                                            <h4 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors">
                                                Professional Skill Check
                                            </h4>
                                            {assessment.improvementTip && (
                                                <p className="text-sm text-muted-foreground line-clamp-1 mt-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                                    {assessment.improvementTip}
                                                </p>
                                            )}
                                        </div>
                                        
                                        <div className="flex items-center gap-6 self-end md:self-center">
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Score</p>
                                                <p className={`text-3xl font-black ${assessment.quizScore >= 80 ? 'text-emerald-500' : assessment.quizScore >= 60 ? 'text-amber-500' : 'text-rose-500'}`}>
                                                    {assessment.quizScore.toFixed(0)}%
                                                </p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                                                <ChevronDown className="w-5 h-5 -rotate-90" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                        
                        {!assessments?.length && (
                            <div className="text-center py-20 px-6 rounded-[2rem] bg-white/5 border border-dashed border-white/10">
                                <Trophy className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                                <h3 className="text-xl font-black mb-2 opacity-40">No assessments yet</h3>
                                <p className="text-muted-foreground/60 text-sm max-w-xs mx-auto mb-8">
                                    Take your first AI assessment to start tracking your professional growth journey.
                                </p>
                                <Button onClick={() => router.push("/interview/mock")} variant="outline" className="rounded-full px-8 h-12 border-white/10 hover:bg-primary/10 hover:text-primary transition-all">
                                    Start Now
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Dialog open={!!selectedQuiz} onOpenChange={() => setSelectedQuiz(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                    </DialogHeader>
                    <QuizResult
                        result={selectedQuiz}
                        hideStartNew
                        onStartNew={() => router.push("/interview/mock")}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}
