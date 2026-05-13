"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2, Brain, Sparkles, CheckCircle2 } from "lucide-react";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Quiz() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [showExplanation, setShowExplanation] = useState(false);

    const {
        loading: generatingQuiz,
        fn: generateQuizFn,
        data: quizData,
    } = useFetch(generateQuiz);

    const {
        loading: savingResult,
        fn: saveQuizResultFn,
        data: resultData,
        setData: setResultData,
    } = useFetch(saveQuizResult);

    useEffect(() => {
        if (quizData) {
            setAnswers(new Array(quizData.length).fill(null));
        }
    }, [quizData]);

    const handleAnswer = (answer) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = answer;
        setAnswers(newAnswers);
    };

    const handleNext = () => {
        if (currentQuestion < quizData.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setShowExplanation(false);
        } else {
            finishQuiz();
        }
    };

    const calculateScore = () => {
        let correct = 0;
        answers.forEach((answer, index) => {
            if (answer === quizData[index].correctAnswer) {
                correct++;
            }
        });
        return (correct / quizData.length) * 100;
    };

    const finishQuiz = async () => {
        const score = calculateScore();
        try {
            await saveQuizResultFn(quizData, answers, score);
            toast.success("Quiz completed!");
        } catch (error) {
            toast.error(error.message || "Failed to save quiz results");
        }
    };

    const startNewQuiz = () => {
        setCurrentQuestion(0);
        setAnswers([]);
        setShowExplanation(false);
        generateQuizFn();
        setResultData(null);
    };

    if (generatingQuiz) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-card/20 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl min-h-[350px]">
                <div className="relative w-12 h-12 mb-6">
                    <div className="absolute inset-0 rounded-full border-3 border-primary/20 border-t-primary animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto w-5 h-5 text-primary animate-pulse" />
                </div>
                <h3 className="text-xl font-bold mb-1.5 animate-pulse">Generating Session</h3>
                <p className="text-muted-foreground font-medium text-center text-xs max-w-xs opacity-70">
                    AI is calibrating industry-specific challenges for you...
                </p>
                <div className="w-full max-w-xs mt-8 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-blue-500 animate-[progress_3s_ease-in-out_infinite]" style={{ width: '100%' }} />
                </div>
            </div>
        );
    }

    // Show results if quiz is completed
    if (resultData) {
        return (
            <div className="animate-in fade-in zoom-in-95 duration-700">
                <QuizResult result={resultData} onStartNew={startNewQuiz} />
            </div>
        );
    }

    if (!quizData) {
        return (
            <Card className="bg-card/20 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[2rem] overflow-hidden p-6 md:p-10 text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 border border-primary/20 mb-6 group-hover:scale-105 transition-transform duration-500">
                    <Brain className="w-7 h-7 text-primary" />
                </div>
                <CardHeader className="p-0 mb-4">
                    <CardTitle className="text-xl md:text-2xl font-bold tracking-tight">Ready for your assessment?</CardTitle>
                    <CardDescription className="text-sm font-medium text-muted-foreground/70 mt-1">
                        Professional verification of your expertise through 10 targeted industry questions.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0 mb-8 max-w-md mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                        {[
                            { text: "Industry Relevant", icon: CheckCircle2 },
                            { text: "AI Personalized", icon: CheckCircle2 },
                            { text: "Detailed Analysis", icon: CheckCircle2 },
                            { text: "Career Feedback", icon: CheckCircle2 }
                        ].map((item, id) => (
                            <div key={id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/5">
                                <item.icon className="w-3 h-3 text-primary" />
                                <span className="text-[11px] font-bold opacity-60">{item.text}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="p-0 flex justify-center">
                    <Button 
                        onClick={generateQuizFn} 
                        className="rounded-full px-8 h-11 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold tracking-tight shadow-[0_0_20px_rgba(var(--primary),0.2)] hover:scale-105 transition-all duration-300"
                    >
                        Begin Assessment
                    </Button>
                </CardFooter>
            </Card>
        );
    }

    const question = quizData[currentQuestion];

    return (
        <Card className="bg-card/20 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[2rem] overflow-hidden">
            <CardHeader className="pb-4 border-b border-white/5">
                <div className="flex items-center justify-between gap-4 mb-3">
                    <Badge variant="secondary" className="rounded-full px-3 py-1 border-primary/20 bg-primary/10 text-primary font-bold uppercase text-[10px] tracking-widest">
                        Assessment Progress
                    </Badge>
                    <span className="text-sm font-bold text-muted-foreground/80 uppercase tracking-tighter">
                        Question {currentQuestion + 1} of {quizData.length}
                    </span>
                </div>
                <Progress 
                    value={((currentQuestion + 1) / quizData.length) * 100} 
                    className="h-1.5 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-blue-500 shadow-sm" 
                />
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-2">
                    <p className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] opacity-70">Challenge Query</p>
                    <h2 className="text-lg md:text-xl font-semibold leading-relaxed text-foreground tracking-tight">
                        {question.question}
                    </h2>
                </div>

                <RadioGroup
                    onValueChange={handleAnswer}
                    value={answers[currentQuestion]}
                    className="grid grid-cols-1 gap-3"
                >
                    {question.options.map((option, index) => (
                        <div key={index} className="relative">
                            <RadioGroupItem 
                                value={option} 
                                id={`option-${index}`} 
                                className="sr-only"
                            />
                            <Label 
                                htmlFor={`option-${index}`}
                                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-300 group
                                    ${answers[currentQuestion] === option 
                                        ? 'bg-primary/10 border-primary shadow-[0_0_10px_rgba(var(--primary),0.05)]' 
                                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}
                            >
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300
                                    ${answers[currentQuestion] === option 
                                        ? 'border-primary bg-primary' 
                                        : 'border-white/20'}`}
                                >
                                    {answers[currentQuestion] === option && (
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary-foreground" />
                                    )}
                                </div>
                                <span className={`text-sm md:text-base font-medium transition-colors ${answers[currentQuestion] === option ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>
                                    {option}
                                </span>
                            </Label>
                        </div>
                    ))}
                </RadioGroup>

                {showExplanation && (
                    <div className="mt-6 p-5 bg-primary/5 border border-primary/10 rounded-2xl animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-2 mb-2">
                            <Brain className="w-3.5 h-3.5 text-primary opacity-70" />
                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Logic & Explanation</p>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium leading-relaxed italic border-l border-primary/20 pl-4">
                            {question.explanation}
                        </p>
                    </div>
                )}
            </CardContent>

            <CardFooter className="p-6 md:p-8 border-t border-white/5 bg-black/10 flex flex-col sm:flex-row justify-between gap-4">
                {!showExplanation && (
                    <Button
                        onClick={() => setShowExplanation(true)}
                        variant="outline"
                        disabled={!answers[currentQuestion]}
                        className="rounded-full px-6 h-10 border-white/10 hover:bg-white/5 text-xs font-bold transition-all"
                    >
                        Reveal Logic
                    </Button>
                )}
                <Button
                    onClick={handleNext}
                    disabled={!answers[currentQuestion] || savingResult}
                    className="ml-auto rounded-full px-8 h-11 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold tracking-tight shadow-[0_0_20px_rgba(var(--primary),0.1)] hover:scale-105 transition-all duration-300"
                >
                    {savingResult ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Finalizing...
                        </>
                    ) : (
                        currentQuestion < quizData.length - 1
                        ? "Next Question"
                        : "Analyze Performance"
                    )}
                </Button>
            </CardFooter>
        </Card>
    );
}
