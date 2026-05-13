import { getCoverLetters } from "@/actions/cover-letter";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoverLetterList from "./_components/cover-letter-list.jsx";

export default async function CoverLetterPage() {
    const coverLetters = await getCoverLetters();

    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="max-w-7xl mx-auto space-y-10">
                <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
                    <div className="space-y-2 text-center md:text-left">
                        <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                            AI Cover Letter
                        </h1>
                        <p className="text-muted-foreground text-sm md:text-base font-medium">
                            Generate and manage tailored cover letters for your applications
                        </p>
                    </div>
                    
                    <Link href="/ai-cover-letter/new">
                        <Button className="rounded-full px-6 py-3 h-auto text-sm font-bold shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:shadow-[0_0_30px_rgba(var(--primary),0.5)] transition-all hover:scale-105 group">
                            <Plus className="h-4 w-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                            Create New Letter
                        </Button>
                    </Link>
                </div>

                <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                    <CoverLetterList coverLetters={coverLetters} />
                </div>
            </div>
        </div>
    );
}
