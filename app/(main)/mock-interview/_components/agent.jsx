"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { interviewer } from "@/data/mock-interview";
import { saveFeedback } from "@/actions/mock-interview";
import {
  getInterviewAttempts,
  incrementInterviewAttempt,
  checkPremiumUnlockRequired,
} from "@/actions/payment";
import PremiumPaymentModal from "./premium-payment-modal";
import { toast } from "sonner";
import { Mic, PhoneOff, Loader2, Sparkles, Activity } from "lucide-react";

const CallStatus = {
    INACTIVE: "INACTIVE",
    CONNECTING: "CONNECTING",
    ACTIVE: "ACTIVE",
    FINISHED: "FINISHED",
};

const Agent = ({
    userName,
    userId,
    interviewId,
    feedbackId,
    type,
    questions,
}) => {
    const router = useRouter();
    const [callStatus, setCallStatus] = useState(CallStatus.INACTIVE);
    const [messages, setMessages] = useState([]);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [lastMessage, setLastMessage] = useState("");
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [attemptCount, setAttemptCount] = useState(0);
    const [needsPremium, setNeedsPremium] = useState(false);
    const vapiAssistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID ?? "af21d5d6-096c-401a-aead-660b774fbba4";

    // Load attempt count and check if premium is needed
    useEffect(() => {
        const loadAttemptData = async () => {
            try {
                const attempts = await getInterviewAttempts(interviewId);
                setAttemptCount(attempts);

                // Check if premium unlock is needed (globally per account, unless admin-granted)
                const requiresPremium = await checkPremiumUnlockRequired();
                setNeedsPremium(requiresPremium);
            } catch (error) {
                console.error("Error loading attempt data:", error);
            }
        };

        loadAttemptData();
    }, [interviewId]);

    useEffect(() => {
        const onCallStart = () => {
            setCallStatus(CallStatus.ACTIVE);
            toast.success("Interview connection established! Speak now.");
        };

        const onCallEnd = () => {
            setCallStatus(CallStatus.FINISHED);
        };

        const onMessage = (message) => {
            if (message.type === "transcript" && message.transcriptType === "final") {
                const newMessage = { role: message.role, content: message.transcript };
                setMessages((prev) => [...prev, newMessage]);
                setLastMessage(message.transcript);
            }
        };

        const onSpeechStart = () => {
            setIsSpeaking(true);
        };

        const onSpeechEnd = () => {
            setIsSpeaking(false);
        };

        const onCallProgress = (progress) => {
            console.log("Vapi call-start-progress:", progress);
        };

        const onError = (error) => {
            const normalized = error && typeof error === "object" ? error : { message: String(error) };
            console.error("Vapi Error:", normalized, "raw:", error);
            toast.error("An error occurred with the voice assistant. Check the console for details.");
            setCallStatus(CallStatus.INACTIVE);
        };

        const onNonfatalError = (error) => {
            console.warn("Vapi nonfatal error:", error);
        };

        vapi.on("call-start", onCallStart);
        vapi.on("call-end", onCallEnd);
        vapi.on("message", onMessage);
        vapi.on("speech-start", onSpeechStart);
        vapi.on("speech-end", onSpeechEnd);
        vapi.on("call-start-progress", onCallProgress);
        vapi.on("error", onError);
        vapi.on("nonfatal-error", onNonfatalError);

        return () => {
            vapi.off("call-start", onCallStart);
            vapi.off("call-end", onCallEnd);
            vapi.off("message", onMessage);
            vapi.off("speech-start", onSpeechStart);
            vapi.off("speech-end", onSpeechEnd);
            vapi.off("call-start-progress", onCallProgress);
            vapi.off("error", onError);
            vapi.off("nonfatal-error", onNonfatalError);
        };
    }, []);

    useEffect(() => {
        const handleGenerateFeedback = async (messages) => {
            toast.info("Analyzing your interview... Please wait.");

            try {
                const { success, feedbackId: id } = await saveFeedback({
                    interviewId: interviewId,
                    transcript: messages,
                    feedbackId,
                });

                if (success && id) {
                    toast.success("Feedback generated successfully!");
                    setTimeout(() => {
                        window.location.href = `/mock-interview/${interviewId}/feedback`;
                    }, 1000);
                } else {
                    toast.error("Failed to generate feedback.");
                    router.push("/mock-interview");
                }
            } catch (error) {
                toast.error("Failed to generate feedback.");
                console.error(error);
            }
        };

        if (callStatus === CallStatus.FINISHED) {
            if (messages.length > 0) {
                handleGenerateFeedback(messages);
            } else {
                toast.error("Interview ended before any conversation was recorded.");
                router.push("/mock-interview");
            }
        }
    }, [callStatus, messages, interviewId, feedbackId, router]);

    const handleCall = async () => {
        // Check if premium is needed (2+ attempts without premium)
        if (needsPremium) {
            setShowPaymentModal(true);
            toast.info("Unlock premium to continue practicing!");
            return;
        }

        setCallStatus(CallStatus.CONNECTING);

        // Increment attempt count
        try {
            const newAttempts = await incrementInterviewAttempt(interviewId);
            console.log("Interview attempt incremented. New count:", newAttempts);
            setAttemptCount(newAttempts);

            // Check if we just reached 2 attempts - show payment prompt after call
            if (newAttempts === 2) {
                toast.info("2 free attempts used. After this, unlock premium for unlimited practice!", { duration: 5000 });
            }
        } catch (error) {
            console.error("Error incrementing attempt:", error);
            toast.error("Error tracking interview attempt. Please try again.");
            setCallStatus(CallStatus.INACTIVE);
            return;
        }

        try {
            let formattedQuestions = "";
            const questionCount = questions?.length || 0;
            if (questions) {
                formattedQuestions = questions
                    .map((q, idx) => `${idx + 1}. ${q}`)
                    .join("\n");
            }

            const systemPrompt = interviewer.model.messages[0].content
                .replace(/{{questions}}/g, formattedQuestions)
                .replace(/{{count}}/g, questionCount)
                .replace(/{{name}}/g, userName || "Candidate");

            const firstMessage = interviewer.firstMessage
                .replace(/{{count}}/g, questionCount)
                .replace(/{{name}}/g, userName || "Candidate");

            const assistantOverrides = {
                name: "Technical Interviewer",
                firstMessage,
                model: {
                    ...interviewer.model,
                    messages: [
                        {
                            role: "system",
                            content: systemPrompt,
                        },
                    ],
                },
            };

            console.log("Starting Vapi interview", { assistantId: vapiAssistantId, assistantOverrides });

            await vapi.start(vapiAssistantId, assistantOverrides);
        } catch (error) {
            const normalizedError = error && typeof error === "object" ? error : { message: String(error) };
            console.error("Vapi Start Error:", normalizedError, "raw:", error);
            toast.error("Failed to start the interview. Please refresh and try again.");
            setCallStatus(CallStatus.INACTIVE);
        }
    };

    const handleDisconnect = () => {
        setCallStatus(CallStatus.FINISHED);
        vapi.stop();
    };

    const handlePaymentSuccess = async () => {
        // Reload attempt data to refresh premium status
        try {
            const requiresPremium = await checkPremiumUnlockRequired(interviewId);
            setNeedsPremium(requiresPremium);
        } catch (error) {
            console.error("Error refreshing premium status:", error);
        }
    };

    return (
        <div className="flex flex-col gap-12 w-full animate-fadeIn pb-20">
            {/* Payment Modal */}
            <PremiumPaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                interviewId={interviewId}
                attemptCount={attemptCount}
                onPaymentSuccess={handlePaymentSuccess}
            />
            {/* Visual Interface */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl mx-auto px-4 mt-8">
                {/* AI Interviewer Side */}
                <div className={cn(
                    "relative flex flex-col items-center justify-center p-10 h-[400px] rounded-[3rem] border backdrop-blur-2xl transition-all duration-700 ease-out overflow-hidden group shadow-2xl",
                    isSpeaking ? "bg-primary/5 border-primary/50 shadow-[0_0_80px_-15px_rgba(var(--primary),0.3)]" : "bg-card/40 border-border shadow-lg"
                )}>
                    {isSpeaking && (
                        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent opacity-50 animate-pulse" />
                    )}

                    <div className="relative z-10 flex flex-col items-center gap-8">
                        <div className="relative size-36 group-hover:scale-105 transition-transform duration-500 ease-out">
                            {/* Animated Glowing Rings */}
                            {callStatus === CallStatus.ACTIVE && (
                                <>
                                    <div className={cn("absolute inset-0 rounded-full border border-primary/30", isSpeaking ? "animate-ping opacity-75" : "animate-pulse opacity-40")} />
                                    <div className={cn("absolute -inset-4 rounded-full border border-primary/20", isSpeaking ? "animate-ping opacity-50 animation-delay-150" : "opacity-0")} />
                                    <div className={cn("absolute -inset-8 rounded-full border border-primary/10", isSpeaking ? "animate-ping opacity-25 animation-delay-300" : "opacity-0")} />
                                </>
                            )}

                            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/20 to-primary/5 blur-md" />
                            <div className="relative z-10 size-full rounded-full overflow-hidden border-2 border-primary/30 bg-zinc-900 p-2 shadow-inner shadow-primary/20">
                                <Image
                                    src="/ai-avatar.png"
                                    alt="AI Agent"
                                    width={140}
                                    height={140}
                                    className="object-contain size-full drop-shadow-lg"
                                    priority
                                />
                            </div>

                            {callStatus === CallStatus.ACTIVE && (
                                <div className="absolute bottom-1 right-1 z-20 flex items-center justify-center size-8 rounded-full bg-background border-2 border-primary shadow-lg">
                                    <Activity className={cn("size-4 text-primary", isSpeaking ? "animate-pulse" : "")} />
                                </div>
                            )}
                        </div>

                        <div className="text-center space-y-1 z-10">
                            <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Nova</h3>
                            <p className="text-primary/80 font-medium tracking-widest text-xs uppercase flex items-center justify-center gap-2">
                                <Sparkles className="size-3" /> Senior Interviewer
                            </p>
                        </div>
                    </div>
                </div>

                {/* Candidate Side */}
                <div className="relative flex flex-col items-center justify-center p-10 h-[400px] rounded-[3rem] border border-border bg-card/20 backdrop-blur-xl shadow-lg transition-all duration-500 overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent pointer-events-none" />

                    <div className="relative z-10 flex flex-col items-center gap-8">
                        <div className="relative size-36 group-hover:scale-105 transition-transform duration-500 ease-out">
                            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 to-transparent blur-md" />
                            <div className="relative z-10 size-full rounded-full overflow-hidden border-2 border-white/10 bg-zinc-900 p-1 shadow-2xl">
                                <Image
                                    src="/user-avatar.png"
                                    alt="Candidate"
                                    width={140}
                                    height={140}
                                    className="object-cover size-full rounded-full opacity-90"
                                    priority
                                />
                            </div>
                            {callStatus === CallStatus.ACTIVE && !isSpeaking && (
                                <div className="absolute bottom-1 right-1 z-20 flex items-center justify-center size-8 rounded-full bg-background border-2 border-green-500 shadow-lg">
                                    <Mic className="size-4 text-green-500 animate-pulse" />
                                </div>
                            )}
                        </div>

                        <div className="text-center space-y-1 z-10">
                            <h3 className="text-3xl font-bold text-white tracking-tight truncate max-w-[200px]">{userName}</h3>
                            <p className="text-muted-foreground font-medium tracking-widest uppercase text-xs">Candidate</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subtitles Area */}
            <div className="w-full max-w-3xl mx-auto px-4 mt-4">
                <div className="min-h-[140px] p-8 rounded-[2rem] border border-white/5 bg-black/40 backdrop-blur-2xl flex flex-col items-center justify-center relative shadow-2xl">
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

                    {lastMessage ? (
                        <div className="space-y-4 w-full animate-in slide-in-from-bottom-4 fade-in duration-700">
                            <p className="text-center text-2xl md:text-3xl font-medium leading-relaxed tracking-tight text-white/90">
                                "{lastMessage}"
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4 text-muted-foreground opacity-60">
                            <div className="p-4 rounded-full bg-white/5 disabled">
                                <Mic className="size-8 group-hover:scale-110 transition-transform" />
                            </div>
                            <p className="text-sm font-medium tracking-widest uppercase">Live Transcript</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Bar */}
            <div className="fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-background via-background/90 to-transparent flex justify-center z-50">
                {callStatus !== CallStatus.ACTIVE ? (
                    <button
                        className={cn(
                            "group relative overflow-hidden inline-flex items-center justify-center px-10 py-5 font-bold text-white transition-all duration-300 bg-primary rounded-full shadow-[0_0_40px_-5px_rgba(var(--primary),0.6)] hover:shadow-[0_0_60px_-5px_rgba(var(--primary),0.8)] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none min-w-[280px]",
                            callStatus === CallStatus.CONNECTING && "opacity-80"
                        )}
                        onClick={handleCall}
                        disabled={callStatus === CallStatus.CONNECTING || callStatus === CallStatus.FINISHED}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />

                        {callStatus === CallStatus.CONNECTING ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="size-6 animate-spin" />
                                <span className="text-lg tracking-wide">Connecting...</span>
                            </div>
                        ) : callStatus === CallStatus.FINISHED ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="size-6 animate-spin" />
                                <span className="text-lg tracking-wide">Generating Report...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 relative z-10">
                                <Mic className="size-6" />
                                <span className="text-lg tracking-wide uppercase">Start Interview</span>
                            </div>
                        )}
                    </button>
                ) : (
                    <button
                        className="group relative overflow-hidden inline-flex items-center justify-center px-10 py-5 font-bold text-white transition-all duration-300 bg-destructive rounded-full shadow-[0_0_40px_-5px_rgba(239,68,68,0.5)] hover:shadow-[0_0_60px_-5px_rgba(239,68,68,0.7)] hover:scale-105 active:scale-95 min-w-[280px]"
                        onClick={handleDisconnect}
                    >
                        <div className="absolute inset-0 bg-black/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        <div className="flex items-center gap-3 relative z-10">
                            <PhoneOff className="size-6 animate-pulse" />
                            <span className="text-lg tracking-wide uppercase">End Call</span>
                        </div>
                    </button>
                )}
            </div>
        </div>
    );
};

export default Agent;
