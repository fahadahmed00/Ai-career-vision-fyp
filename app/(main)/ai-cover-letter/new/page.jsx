"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default function NewCoverLetterPage() {
    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
             {/* Ambient Background Glows */}
             <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="max-w-5xl mx-auto space-y-10">
                <div className="flex flex-col space-y-4">
                    <Link href="/ai-cover-letter">
                        <Button variant="ghost" className="gap-2 pl-0 text-muted-foreground hover:text-primary transition-colors group">
                            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                            Back to Cover Letters
                        </Button>
                    </Link>

                    <div className="space-y-2">
                        <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                            Create Cover Letter
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium">
                            Tailor your application for your next big opportunity
                        </p>
                    </div>
                </div>

                <div className="pt-6">
                    <CoverLetterGenerator />
                </div>
            </div>
        </div>
    );
}
