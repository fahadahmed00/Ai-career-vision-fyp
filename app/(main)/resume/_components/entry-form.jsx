"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter,
} from "@/components/ui/card";
import { entrySchema } from "@/app/lib/schema";
import { Sparkles, PlusCircle, X, Pencil, Save, Loader2, Calendar, Briefcase, GraduationCap, Box } from "lucide-react";
import { improveWithAI } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";
import { Badge } from "@/components/ui/badge";

const formatDisplayDate = (dateString) => {
    if (!dateString) return "";
    try {
        const date = parse(dateString, "yyyy-MM", new Date());
        return format(date, "MMM yyyy");
    } catch {
        return dateString;
    }
};

export function EntryForm({ type, entries, onChange }) {
    const [isAdding, setIsAdding] = useState(false);

    const {
        register,
        handleSubmit: handleValidation,
        formState: { errors },
        reset,
        watch,
        setValue,
    } = useForm({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            title: "",
            organization: "",
            startDate: "",
            endDate: "",
            description: "",
            current: false,
        },
    });

    const current = watch("current");

    const handleAdd = handleValidation((data) => {
        const formattedEntry = {
            ...data,
            startDate: formatDisplayDate(data.startDate),
            endDate: data.current ? "" : formatDisplayDate(data.endDate),
        };

        onChange([...entries, formattedEntry]);
        reset();
        setIsAdding(false);
    });

    const handleDelete = (index) => {
        const newEntries = entries.filter((_, i) => i !== index);
        onChange(newEntries);
    };

    const {
        loading: isImproving,
        fn: improveWithAIFn,
        data: improvedContent,
        error: improveError,
    } = useFetch(improveWithAI);

    useEffect(() => {
        if (improvedContent && !isImproving) {
            setValue("description", improvedContent);
            toast.success("AI magic applied to description!");
        }
    }, [improvedContent, isImproving]);

    const handleImproveDescription = async () => {
        const description = watch("description");
        if (!description) return toast.error("Enter a description first");
        await improveWithAIFn({ current: description, type: type.toLowerCase() });
    };

    const getIcon = () => {
        switch(type) {
            case "Experience": return <Briefcase className="w-4 h-4" />;
            case "Education": return <GraduationCap className="w-4 h-4" />;
            default: return <Box className="w-4 h-4" />;
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Existing Entries List */}
            <div className="grid grid-cols-1 gap-4">
                {entries.map((item, index) => (
                    <div key={index} className="group relative bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-primary/30 transition-all duration-300">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex gap-4">
                                <div className="mt-1 p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                    {getIcon()}
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-base tracking-tight leading-none">{item.title}</h4>
                                    <p className="text-sm font-medium text-muted-foreground">{item.organization}</p>
                                    <div className="flex items-center gap-2 pt-1 text-[10px] font-black uppercase tracking-widest text-primary/60">
                                        <Calendar className="w-3 h-3" />
                                        {item.current ? `${item.startDate} - Present` : `${item.startDate} - ${item.endDate}`}
                                    </div>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(index)}
                                className="h-8 w-8 rounded-full hover:bg-rose-500/10 hover:text-rose-500 text-muted-foreground/40"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        {item.description && (
                            <div className="mt-4 pt-4 border-t border-white/5">
                                <p className="text-sm text-muted-foreground leading-relaxed italic line-clamp-3">
                                    "{item.description}"
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Add New Entry Flow */}
            {isAdding ? (
                <Card className="bg-white/5 border border-primary/20 rounded-3xl overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl">
                    <CardHeader className="bg-primary/5 py-4 px-6 border-b border-primary/10">
                        <div className="flex items-center gap-2">
                             <PlusCircle className="w-4 h-4 text-primary" />
                             <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">New {type} Entry</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Title / Role</Label>
                                <Input placeholder="e.g. Software Engineer" {...register("title")} className="bg-black/20 border-white/10" />
                                {errors.title && <p className="text-xs text-rose-500 font-bold">{errors.title.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label>Organization</Label>
                                <Input placeholder="e.g. Google" {...register("organization")} className="bg-black/20 border-white/10" />
                                {errors.organization && <p className="text-xs text-rose-500 font-bold">{errors.organization.message}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Start Date</Label>
                                <Input type="month" {...register("startDate")} className="bg-black/20 border-white/10" />
                                {errors.startDate && <p className="text-xs text-rose-500 font-bold">{errors.startDate.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label>End Date</Label>
                                <Input type="month" {...register("endDate")} disabled={current} className="bg-black/20 border-white/10" />
                                {errors.endDate && <p className="text-xs text-rose-500 font-bold">{errors.endDate.message}</p>}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 group cursor-pointer" onClick={() => setValue("current", !current)}>
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${current ? 'bg-primary border-primary' : 'border-white/20'}`}>
                                {current && <X className="w-3.5 h-3.5 text-primary-foreground stroke-[4]" />}
                            </div>
                            <input type="checkbox" {...register("current")} className="hidden" />
                            <span className="text-xs font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">I currently work/study here</span>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Detailed Description</Label>
                                <Textarea placeholder="What were your accomplishments?" className="min-h-[150px] bg-black/20 border-white/10 p-4" {...register("description")} />
                                {errors.description && <p className="text-xs text-rose-500 font-bold">{errors.description.message}</p>}
                            </div>
                            
                            <Button type="button" variant="ghost" size="sm" onClick={handleImproveDescription} disabled={isImproving || !watch("description")} className="w-full h-11 rounded-xl border-primary/20 bg-primary/5 hover:bg-primary/10 gap-2">
                                {isImproving ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Sparkles className="h-4 w-4 text-primary" />}
                                <span className="font-bold">Enhance Description with AI</span>
                            </Button>
                        </div>
                    </CardContent>
                    <CardFooter className="p-6 bg-black/20 flex justify-end gap-3 border-t border-white/5">
                        <Button type="button" variant="ghost" onClick={() => { reset(); setIsAdding(false); }} className="rounded-full px-6 font-bold">Cancel</Button>
                        <Button type="button" onClick={handleAdd} className="rounded-full px-8 bg-primary hover:bg-primary/90 font-black shadow-lg">Confirm & Add</Button>
                    </CardFooter>
                </Card>
            ) : (
                <Button
                    variant="outline"
                    onClick={() => setIsAdding(true)}
                    className="w-full h-14 rounded-2xl border-dashed border-white/10 bg-white/5 hover:bg-white/10 hover:border-primary/40 text-muted-foreground hover:text-primary transition-all group"
                >
                    <PlusCircle className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Add One More {type}</span>
                </Button>
            )}
        </div>
    );
}

const Label = ({ children, className }) => (
    <label className={`block text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1.5 ${className}`}>
        {children}
    </label>
);
