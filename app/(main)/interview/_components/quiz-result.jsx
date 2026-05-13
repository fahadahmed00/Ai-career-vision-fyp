"use client";

import { Trophy, CheckCircle2, XCircle, Brain, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

export default function QuizResult({
    result,
    hideStartNew = false,
    onStartNew,
}) {
    const router = useRouter();
    if (!result) return null;

    return (
        <div className="mx-auto space-y-10">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 mb-2">
                    <Trophy className="h-8 w-8 text-amber-500 animate-bounce" />
                </div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
                    Performance <span className="text-primary font-black uppercase tracking-widest text-xs px-2 py-1 bg-primary/10 rounded-lg ml-2">Breakdown</span>
                </h1>
                
                <div className="max-w-md mx-auto space-y-3 pt-2">
                    <div className="flex items-end justify-center gap-1">
                        <span className="text-4xl font-black tracking-tighter">{result.quizScore.toFixed(0)}</span>
                        <span className="text-lg font-bold text-muted-foreground pb-1">%</span>
                    </div>
                    <Progress value={result.quizScore} className="h-1.5 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-blue-500 shadow-[0_0_10px_rgba(var(--primary),0.1)]" />
                </div>
            </div>

            {result.improvementTip && (
                <div className="bg-primary/5 border border-primary/10 p-6 rounded-3xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Brain className="w-12 h-12 text-primary" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-primary mb-2">Growth Insight</p>
                    <p className="text-muted-foreground font-medium leading-relaxed italic">
                        "{result.improvementTip}"
                    </p>
                </div>
            )}

            <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="text-xl font-black tracking-tight">Question Analysis</h3>
                    <Badge variant="outline" className="rounded-full px-4 border-white/10 text-muted-foreground font-bold">
                        {result.questions.length} Items Total
                    </Badge>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                    {result.questions.map((q, index) => (
                        <div key={index} className="group bg-white/5 border border-white/5 rounded-3xl p-6 hover:border-primary/20 transition-all duration-500">
                            <div className="flex items-start justify-between gap-6 mb-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Question {index + 1}</p>
                                    <p className="text-lg font-bold leading-snug group-hover:text-foreground transition-colors">{q.question}</p>
                                </div>
                                {q.isCorrect ? (
                                    <div className="p-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                ) : (
                                    <div className="p-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500">
                                        <XCircle className="h-6 w-6" />
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className={`p-4 rounded-2xl border ${q.isCorrect ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-rose-500/5 border-rose-500/10'}`}>
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Your Response</p>
                                    <p className={`text-sm font-bold ${q.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>{q.userAnswer}</p>
                                </div>
                                {!q.isCorrect && (
                                    <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Correct Answer</p>
                                        <p className="text-sm font-bold text-emerald-400">{q.answer}</p>
                                    </div>
                                )}
                            </div>

                            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <div className="flex items-center gap-2 mb-2">
                                    <Brain className="w-3.5 h-3.5 text-primary opacity-60" />
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Analysis & Explanation</p>
                                </div>
                                <p className="text-sm text-muted-foreground/80 font-medium leading-relaxed">{q.explanation}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <CardFooter className="flex flex-col sm:flex-row gap-4 pt-4 px-0">
                {!hideStartNew && (
                    <Button onClick={onStartNew} className="flex-1 rounded-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-tight shadow-lg transition-all gap-2">
                        <RotateCcw className="w-4 h-4" />
                        Start New Quiz
                    </Button>
                )}
                <Button 
                    onClick={() => router.push("/interview")}
                    variant="outline"
                    className="flex-1 rounded-full h-12 border-white/10 hover:bg-white/5 font-bold transition-all gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Analysis
                </Button>
            </CardFooter>
        </div>
    );
}
