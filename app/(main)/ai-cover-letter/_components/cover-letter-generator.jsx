"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Sparkles, ArrowRight, Briefcase, Building2, FileText, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateCoverLetter } from "@/actions/cover-letter";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";

export default function CoverLetterGenerator() {
    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        watch
    } = useForm({
        resolver: zodResolver(coverLetterSchema),
    });

    const watchedValues = watch();

    const {
        loading: generating,
        fn: generateLetterFn,
        data: generatedLetter,
    } = useFetch(generateCoverLetter);

    // Update content when letter is generated
    useEffect(() => {
        if (generatedLetter) {
            toast.success("Cover letter generated successfully!");
            router.push(`/ai-cover-letter/${generatedLetter.id}`);
            reset();
        }
    }, [generatedLetter]);

    const onSubmit = async (data) => {
        try {
            await generateLetterFn(data);
        } catch (error) {
            toast.error(error.message || "Failed to generate cover letter");
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Left Pane: Input Form */}
            <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                <Card className="bg-white/5 backdrop-blur-xl border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <CardHeader className="bg-gradient-to-br from-primary/5 to-transparent p-8 md:p-10">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-primary/10 rounded-2xl">
                                <Wand2 className="w-6 h-6 text-primary" />
                            </div>
                            <CardTitle className="text-3xl font-black tracking-tight">Writing Pad</CardTitle>
                        </div>
                        <CardDescription className="text-base">
                            Provide the job details and let our AI craft your perfect opening statement.
                        </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="p-8 md:p-10 pt-0">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="companyName" className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                                        <Building2 className="w-4 h-4" /> Company Name
                                    </Label>
                                    <Input
                                        id="companyName"
                                        placeholder="e.g. Google, Tesla, Stripe"
                                        className="bg-white/5 border-white/10 rounded-2xl h-14 px-6 focus:ring-primary focus:border-primary transition-all text-lg font-medium"
                                        {...register("companyName")}
                                    />
                                    {errors.companyName && (
                                        <p className="text-xs font-bold text-red-500 ml-2 animate-pulse uppercase tracking-tight">
                                            {errors.companyName.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    <Label htmlFor="jobTitle" className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                                        <Briefcase className="w-4 h-4" /> Job Title
                                    </Label>
                                    <Input
                                        id="jobTitle"
                                        placeholder="e.g. Senior Frontend Engineer"
                                        className="bg-white/5 border-white/10 rounded-2xl h-14 px-6 focus:ring-primary focus:border-primary transition-all text-lg font-medium"
                                        {...register("jobTitle")}
                                    />
                                    {errors.jobTitle && (
                                        <p className="text-xs font-bold text-red-500 ml-2 animate-pulse uppercase tracking-tight">
                                            {errors.jobTitle.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="jobDescription" className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                                    <FileText className="w-4 h-4" /> Job Description
                                </Label>
                                <Textarea
                                    id="jobDescription"
                                    placeholder="Paste the requirements or key responsibilities here..."
                                    className="bg-white/5 border-white/10 rounded-2xl min-h-[250px] p-6 focus:ring-primary focus:border-primary transition-all text-lg leading-relaxed resize-none custom-scrollbar"
                                    {...register("jobDescription")}
                                />
                                {errors.jobDescription && (
                                    <p className="text-xs font-bold text-red-500 ml-2 animate-pulse uppercase tracking-tight">
                                        {errors.jobDescription.message}
                                    </p>
                                )}
                            </div>

                            <Button 
                                type="submit" 
                                disabled={generating}
                                className="w-full rounded-2xl py-8 h-auto text-xl font-black bg-primary hover:bg-primary/90 shadow-[0_10px_30px_rgba(var(--primary),0.3)] hover:shadow-primary/50 transition-all hover:scale-[1.02] active:scale-100 group"
                            >
                                {generating ? (
                                    <>
                                        <Loader2 className="mr-3 h-6 w-6 animate-spin text-white" />
                                        <span>AI is Crafting...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Generate Masterpiece</span>
                                        <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* Right Pane: Live Ghost Preview */}
            <div className="hidden lg:block space-y-4 animate-in fade-in slide-in-from-right-8 duration-700 delay-300">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">Ghost Canvas / Preliminary View</span>
                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                </div>
                
                <div className="relative group">
                    <div className="absolute inset-0 bg-primary/20 rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-1000" />
                    <div className="relative bg-white text-black p-12 shadow-2xl rounded-[1.5rem] min-h-[700px] border border-white/5 scale-[0.98] origin-top transition-transform duration-500 group-hover:scale-100">
                        <div className="space-y-8 opacity-40">
                            {/* Contact Header Placeholder */}
                            <div className="w-48 h-4 bg-gray-200 rounded-full" />
                            <div className="w-32 h-3 bg-gray-100 rounded-full" />
                            
                            <div className="space-y-4 pt-8">
                                <div className="w-64 h-6 bg-gray-300 rounded-full font-bold">
                                    {watchedValues.companyName ? `Dear Recruitment Team at ${watchedValues.companyName},` : "Dear Recruitment Team,"}
                                </div>
                                <div className="w-full h-4 bg-gray-100 rounded-full" />
                                <div className="w-[90%] h-4 bg-gray-100 rounded-full" />
                                <div className="w-[95%] h-4 bg-gray-100 rounded-full" />
                            </div>

                            <div className="space-y-4 pt-4">
                                <div className="w-full h-4 bg-gray-100 rounded-full" />
                                <div className="w-[85%] h-4 bg-gray-100 rounded-full" />
                                <div className="w-full h-4 bg-gray-100 rounded-full" />
                            </div>

                            <div className="space-y-4 pt-4">
                                <div className="w-[40%] h-6 bg-gray-200 rounded-full font-bold" />
                                <div className="w-32 h-4 bg-gray-100 rounded-full" />
                            </div>
                        </div>

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-[1.5rem]">
                            <div className="bg-black text-white px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-500">
                                Result will be customized to your prompt
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
