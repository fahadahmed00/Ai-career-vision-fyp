"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Briefcase, Calendar, ChevronRight, Edit2, Eye, FileSearch, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";

export default function CoverLetterList({ coverLetters }) {
    const router = useRouter();

    const handleDelete = async (id) => {
        try {
            await deleteCoverLetter(id);
            toast.success("Cover letter deleted successfully!");
            router.refresh();
        } catch (error) {
            toast.error(error.message || "Failed to delete cover letter");
        }
    };

    if (!coverLetters?.length) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] text-center space-y-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                    <FileSearch className="w-10 h-10 text-primary opacity-50" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-foreground">No Cover Letters Yet</h3>
                    <p className="text-muted-foreground max-w-sm">
                        Ready to stand out? Generate your first AI-tailored cover letter to start your journey.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coverLetters.map((letter) => (
                <Card key={letter.id} className="group relative bg-white/5 backdrop-blur-xl border-white/10 rounded-[2rem] overflow-hidden hover:bg-white/10 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/5">
                    <CardHeader className="relative">
                        <div className="flex flex-col space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-primary/10 rounded-2xl">
                                    <Briefcase className="w-6 h-6 text-primary" />
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="bg-black/80 backdrop-blur-2xl border-white/10 rounded-[2rem]">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle className="text-2xl font-bold">Delete Cover Letter?</AlertDialogTitle>
                                                <AlertDialogDescription className="text-muted-foreground text-lg">
                                                    This will permanently remove the tailored letter for <span className="font-bold text-foreground">{letter.jobTitle}</span> at <span className="font-bold text-foreground">{letter.companyName}</span>.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter className="gap-4 mt-6">
                                                <AlertDialogCancel className="rounded-full px-8 py-6 h-auto font-bold border-white/10 hover:bg-white/5 transition-all text-base">Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => handleDelete(letter.id)}
                                                    className="rounded-full px-8 py-6 h-auto font-bold bg-red-600 hover:bg-red-700 transition-all text-base"
                                                >
                                                    Delete Document
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                            
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors duration-300">
                                    {letter.jobTitle}
                                </h3>
                                <p className="text-muted-foreground font-medium flex items-center gap-1.5 text-sm">
                                    at <span className="text-foreground">{letter.companyName}</span>
                                </p>
                            </div>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-4 text-[13px] text-muted-foreground/60 font-medium">
                            <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                                <Calendar className="w-3.5 h-3.5" />
                                {format(new Date(letter.createdAt), "MMM d, yyyy")}
                            </div>
                        </div>
                        
                        <div className="relative">
                            <div className="text-muted-foreground text-[13px] line-clamp-3 leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                                {letter.jobDescription}
                            </div>
                            <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/20 group-hover:from-transparent to-transparent pointer-events-none" />
                        </div>

                        <Button 
                            className="w-full rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-primary hover:border-primary hover:text-primary-foreground group/btn transition-all duration-300 py-6 font-bold"
                            onClick={() => router.push(`/ai-cover-letter/${letter.id}`)}
                        >
                            View Document
                            <ChevronRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
