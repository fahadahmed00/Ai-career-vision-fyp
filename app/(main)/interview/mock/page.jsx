import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Quiz from "../_components/quiz";

export default function MockInterviewPage() {
    return (
        <div className="space-y-10 pb-12">
            {/* Header / Back Navigation */}
            <div className="flex flex-col space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
                <Link href="/interview">
                    <Button variant="ghost" className="group w-fit gap-2 -ml-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full px-4 transition-all">
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Analysis
                    </Button>
                </Link>

                <div className="space-y-2">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight">
                        AI <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-500">Assessment</span>
                    </h1>
                    <p className="text-muted-foreground text-sm md:text-base font-medium max-w-xl leading-relaxed">
                        Validate your expertise with real-time, industry-calibrated questions generated specifically for your career track.
                    </p>
                </div>
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                <Quiz />
            </div>
        </div>
    );
}
