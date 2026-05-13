"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    AlertTriangle,
    Download,
    Edit,
    Loader2,
    Monitor,
    Save,
    Sparkles,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    Eye,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { saveResume, improveWithAI } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";

const STEPS = [
    { id: "contact", title: "Contact", description: "How can recruiters reach you?" },
    { id: "summary", title: "Summary", description: "Your professional elevator pitch" },
    { id: "skills", title: "Skills", description: "Highlight your key expertise" },
    { id: "experience", title: "Work", description: "Your career journey" },
    { id: "education", title: "Education", description: "Academic background" },
    { id: "projects", title: "Projects", description: "Showcase your best work" },
];

export default function ResumeBuilder({ initialContent }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [previewContent, setPreviewContent] = useState(initialContent);
    const { user } = useUser();
    const [resumeMode, setResumeMode] = useState("preview");

    const {
        control,
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(resumeSchema),
        defaultValues: {
            contactInfo: {
                email: "",
                mobile: "",
                linkedin: "",
                twitter: "",
                profileImage: "",
            },
            summary: "",
            skills: "",
            experience: [],
            education: [],
            projects: [],
        },
    });

    const {
        loading: isSaving,
        fn: saveResumeFn,
        data: saveResult,
        error: saveError,
    } = useFetch(saveResume);

    const {
        loading: isImprovingSummary,
        fn: improveWithAIFn,
        data: improvedSummary,
        error: improveSummaryError,
    } = useFetch(improveWithAI);

    const formValues = watch();

    // Live update preview
    useEffect(() => {
        const newContent = getCombinedContent();
        setPreviewContent(newContent || initialContent);
    }, [formValues]);

    useEffect(() => {
        if (saveResult && !isSaving) {
            toast.success("Resume saved successfully!");
        }
        if (saveError) {
            toast.error(saveError.message || "Failed to save resume");
        }
    }, [saveResult, saveError, isSaving]);

    useEffect(() => {
        if (improvedSummary && !isImprovingSummary) {
            setValue("summary", improvedSummary);
            toast.success("Summary improved successfully!");
        }
    }, [improvedSummary, isImprovingSummary]);

    const handleImproveSummary = async () => {
        const summary = watch("summary");
        if (!summary) return toast.error("Please enter a summary first");
        await improveWithAIFn({ current: summary, type: "summary" });
    };

    const getContactMarkdown = () => {
        const { contactInfo } = formValues;
        const parts = [];
        if (contactInfo.email) parts.push(`📧 ${contactInfo.email}`);
        if (contactInfo.mobile) parts.push(`📱 ${contactInfo.mobile}`);
        if (contactInfo.linkedin) parts.push(`💼 [LinkedIn](${contactInfo.linkedin})`);
        if (contactInfo.twitter) parts.push(`🐦 [Twitter](${contactInfo.twitter})`);

        const imageBlock = contactInfo.profileImage
            ? `<div align="center"><img src="${contactInfo.profileImage}" alt="Profile Image" style="width: 140px; height: 140px; object-fit: cover; border-radius: 50%; margin: 0 auto 1rem; display: block;" /></div>`
            : "";

        return [
            imageBlock,
            `## <div align="center">${user.fullName}</div>`,
            parts.length > 0 ? `<div align="center">${parts.join(" | ")}</div>` : "",
        ]
            .filter(Boolean)
            .join("\n\n");
    };

    const getCombinedContent = () => {
        const { summary, skills, experience, education, projects } = formValues;
        return [
            getContactMarkdown(),
            summary && `## Professional Summary\n\n${summary}`,
            skills && `## Skills\n\n${skills}`,
            entriesToMarkdown(experience, "Work Experience"),
            entriesToMarkdown(education, "Education"),
            entriesToMarkdown(projects, "Projects"),
        ]
        .filter(Boolean)
        .join("\n\n");
    };

    const [isGenerating, setIsGenerating] = useState(false);
    const generatePDF = async () => {
        if (typeof window === "undefined") return;
        setIsGenerating(true);
        try {
            const html2pdf = (await import("html2pdf.js")).default;
            const element = document.getElementById("resume-pdf");
            if (!element) return;

            await new Promise((res) => setTimeout(res, 500));
            const opt = {
                margin: 0,
                filename: `${user.fullName.replace(" ", "_")}_Resume.pdf`,
                image: { type: "jpeg", quality: 1 },
                html2canvas: { 
                    scale: 2,
                    useCORS: true,
                    letterRendering: false,
                    onclone: (doc) => {
                        // 1. Remove ONLY the main stylesheets to clear oklch/lab variables
                        const styles = doc.head.querySelectorAll("style, link[rel='stylesheet']");
                        styles.forEach(s => s.remove());

                        // 2. Remove all SVGs
                        doc.querySelectorAll("svg").forEach(svg => svg.remove());

                        // 3. Inject a fresh, stable professional CSS
                        const style = doc.createElement("style");
                        style.innerHTML = `
                            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
                            
                            * { 
                                box-sizing: border-box;
                                -webkit-print-color-adjust: exact;
                            }
                            
                            html, body {
                                background-color: #ffffff !important;
                                color: #000000 !important;
                                font-family: 'Inter', sans-serif !important;
                                margin: 0 !important;
                                padding: 0 !important;
                            }

                            #resume-pdf { 
                                width: 210mm !important;
                                min-height: 296mm !important; 
                                padding: 25mm 20mm !important;
                                background-color: #ffffff !important;
                                display: block !important;
                                font-size: 12px !important;
                                line-height: 1.5 !important;
                            }
                            
                            h1, h2, h3, h4, p, li, div {
                                color: #000000 !important;
                                word-spacing: normal !important;
                                letter-spacing: normal !important;
                            }

                            h2 { 
                                border-bottom: 2px solid #000000 !important;
                                padding-bottom: 5px !important;
                                margin-top: 25px !important;
                                margin-bottom: 12px !important;
                                text-transform: uppercase !important;
                                font-size: 16px !important;
                                font-weight: bold !important;
                            }
                            
                            h3 { 
                                font-size: 14px !important; 
                                margin-top: 18px !important; 
                                margin-bottom: 8px !important; 
                                font-weight: bold !important;
                            }
                            
                            p, li { 
                                font-size: 12px !important; 
                                line-height: 1.6 !important; 
                                margin-bottom: 8px !important; 
                            }
                            
                            ul, ol { 
                                margin-left: 20px !important; 
                                margin-bottom: 10px !important; 
                            }
                            
                            div[align="center"] {
                                text-align: center !important;
                                margin-bottom: 20px !important;
                            }

                            a { text-decoration: none !important; color: #000000 !important; }
                        `;
                        doc.head.appendChild(style);
                    }
                },
                jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
                pagebreak: { mode: 'avoid-all' }
            };
            await html2pdf().set(opt).from(element).save();
            toast.success("Resume downloaded!");
        } catch (error) {
            console.error("PDF error:", error);
            toast.error("Failed to generate PDF");
        } finally {
            setIsGenerating(false);
        }
    };

    const convertFileToDataUrl = async (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleProfileImageUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const dataUrl = await convertFileToDataUrl(file);
            setValue("contactInfo.profileImage", dataUrl);
            toast.success("Profile image added to resume preview.");
        } catch (error) {
            console.error("Image upload error:", error);
            toast.error("Failed to upload image. Please try a different file.");
        }
    };

    const onSubmit = async () => {
        try {
            await saveResumeFn(previewContent.trim());
        } catch (error) {
            console.error("Save error:", error);
        }
    };

    return (
        <div data-color-mode="light" className="relative space-y-8 animate-in fade-in duration-700">
            {/* Premium Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
                <div className="flex flex-col gap-4">
                    <div className="inline-flex items-center w-fit gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
                        Build your career
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                        Resume Builder
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">
                        Create a professional resume with AI-powered guidance
                    </p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Button
                        onClick={onSubmit}
                        disabled={isSaving}
                        className="flex-1 md:flex-none rounded-full h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-black tracking-tight shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:scale-105 transition-all gap-2"
                    >
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Revision
                    </Button>
                    <Button 
                        onClick={generatePDF} 
                        disabled={isGenerating}
                        variant="outline"
                        className="flex-1 md:flex-none rounded-full h-12 px-8 font-bold gap-2 border-white/10 hover:bg-white/5"
                    >
                        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Download PDF
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                {/* Left Side: Modular Form */}
                <div className="space-y-8 order-2 lg:order-1">
                    {/* Stepper Header */}
                    <div className="bg-card/20 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between gap-4 mb-6">
                            <div className="space-y-1">
                                <h3 className="text-xl font-black tracking-tight">{STEPS[currentStep].title}</h3>
                                <p className="text-xs text-muted-foreground font-medium">{STEPS[currentStep].description}</p>
                            </div>
                            <Badge variant="outline" className="rounded-full bg-primary/10 border-primary/20 text-primary font-bold">
                                Step {currentStep + 1} / {STEPS.length}
                            </Badge>
                        </div>
                        <Progress value={((currentStep + 1) / STEPS.length) * 100} className="h-1.5 bg-white/5" />
                    </div>

                    {/* Step Content */}
                    <div className="bg-card/20 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl min-h-[500px]">
                        {currentStep === 0 && (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Email Address</Label>
                                        <Input {...register("contactInfo.email")} type="email" placeholder="john@example.com" className="h-12 bg-white/5 border-white/10" />
                                        {errors.contactInfo?.email && <p className="text-xs text-rose-500 font-bold">{errors.contactInfo.email.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Mobile Number</Label>
                                        <Input {...register("contactInfo.mobile")} placeholder="+1 (555) 000-0000" className="h-12 bg-white/5 border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">LinkedIn Profile</Label>
                                        <Input {...register("contactInfo.linkedin")} placeholder="https://linkedin.com/..." className="h-12 bg-white/5 border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Twitter / X</Label>
                                        <Input {...register("contactInfo.twitter")} placeholder="https://x.com/..." className="h-12 bg-white/5 border-white/10" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 gap-6 mt-6">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Profile Photo URL</Label>
                                        <Input {...register("contactInfo.profileImage")} type="url" placeholder="https://example.com/photo.jpg" className="h-12 bg-white/5 border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Upload Profile Photo</Label>
                                        <input type="file" accept="image/*" onChange={handleProfileImageUpload} className="w-full text-sm text-slate-200 file:mr-4 file:rounded-full file:border-0 file:bg-primary/20 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/30" />
                                    </div>
                                </div>
                                {formValues.contactInfo?.profileImage && (
                                    <div className="mt-4 rounded-3xl overflow-hidden border border-primary/20 bg-white/5 p-4">
                                        <p className="text-xs uppercase tracking-widest text-primary/70 font-black mb-2">Preview</p>
                                        <img src={formValues.contactInfo.profileImage} alt="Profile preview" className="w-32 h-32 rounded-full object-cover mx-auto" />
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 1 && (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-4">
                                    <Controller
                                        name="summary"
                                        control={control}
                                        render={({ field }) => (
                                            <Textarea {...field} className="min-h-[250px] bg-white/5 border-white/10 p-5 leading-relaxed rounded-2xl" placeholder="Describe your professional journey and key impact..." />
                                        )}
                                    />
                                    {errors.summary && <p className="text-xs text-rose-500 font-bold">{errors.summary.message}</p>}
                                    <Button type="button" variant="outline" size="sm" onClick={handleImproveSummary} disabled={isImprovingSummary || !watch("summary")} className="w-full h-12 rounded-2xl border-primary/20 bg-primary/5 hover:bg-primary/10 gap-2">
                                        {isImprovingSummary ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Sparkles className="h-4 w-4 text-primary" />}
                                        <span className="font-bold">Improve with AI Magic</span>
                                    </Button>
                                </div>
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                <Controller
                                    name="skills"
                                    control={control}
                                    render={({ field }) => (
                                        <Textarea {...field} className="min-h-[250px] bg-white/5 border-white/10 p-5 leading-relaxed rounded-2xl" placeholder="List your technical and soft skills (e.g., Next.js, Product Management, UI Design)..." />
                                    )}
                                />
                                {errors.skills && <p className="text-xs text-rose-500 font-bold">{errors.skills.message}</p>}
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div className="animate-in slide-in-from-bottom-4 duration-500">
                                <Controller name="experience" control={control} render={({ field }) => <EntryForm type="Experience" entries={field.value} onChange={field.onChange} />} />
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div className="animate-in slide-in-from-bottom-4 duration-500">
                                <Controller name="education" control={control} render={({ field }) => <EntryForm type="Education" entries={field.value} onChange={field.onChange} />} />
                            </div>
                        )}

                        {currentStep === 5 && (
                            <div className="animate-in slide-in-from-bottom-4 duration-500">
                                <Controller name="projects" control={control} render={({ field }) => <EntryForm type="Project" entries={field.value} onChange={field.onChange} />} />
                            </div>
                        )}
                    </div>

                    {/* Stepper Controls */}
                    <div className="flex items-center justify-between pt-4">
                        <Button
                            variant="ghost"
                            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                            disabled={currentStep === 0}
                            className="rounded-full px-6 h-12 font-bold gap-2 hover:bg-white/5"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous Step
                        </Button>
                        {currentStep < STEPS.length - 1 ? (
                            <Button
                                onClick={() => setCurrentStep(Math.min(STEPS.length - 1, currentStep + 1))}
                                className="rounded-full px-8 h-12 bg-primary hover:bg-primary/90 font-black gap-2 transition-all shadow-[0_0_20px_rgba(var(--primary),0.2)]"
                            >
                                Continue to {STEPS[currentStep + 1].title}
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button
                                onClick={onSubmit}
                                disabled={isSaving}
                                className="rounded-full px-8 h-12 bg-emerald-500 hover:bg-emerald-600 font-black gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                Finalize & Save
                            </Button>
                        )}
                    </div>
                </div>

                {/* Right Side: A4 Live Preview Canvas */}
                <div className="sticky top-10 space-y-4 order-1 lg:order-2">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <Eye className="w-4 h-4 text-primary" />
                            <span className="text-xs font-black uppercase tracking-widest opacity-60">Live Canvas Rendering</span>
                        </div>
                        <Badge variant="secondary" className="rounded-full bg-white/5 text-[9px] font-black uppercase">A4 / PDF Optimized</Badge>
                    </div>
                    
                    <div className="relative group">
                        {/* Workbench styling for the A4 page */}
                        <div className="bg-black/30 backdrop-blur-3xl border border-white/5 rounded-[2rem] p-4 md:p-10 shadow-2xl transition-all duration-700 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar">
                            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                                <Sparkles className="w-40 h-40 text-primary animate-pulse" />
                            </div>
                            
                            <div 
                                id="resume-pdf" 
                                className="bg-white text-black p-10 md:p-16 shadow-2xl mx-auto"
                                style={{ 
                                    width: "100%",
                                    maxWidth: "210mm",
                                    minHeight: "297mm",
                                    fontFamily: "'Inter', sans-serif" 
                                }}
                            >
                                <MDEditor.Markdown
                                    source={previewContent || "# Your Career Story Starts Here\n\nStart filling out the sections on the left to see your professional resume take shape in real-time."}
                                    style={{
                                        background: "white",
                                        color: "black",
                                        fontSize: "13px",
                                        lineHeight: "1.5"
                                    }}
                                />
                            </div>
                        </div>
                        
                        {/* Overlay to switch to direct markdown editing if needed */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-2.5 rounded-full bg-black/80 backdrop-blur-xl border border-white/10 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                           <Edit className="w-3.5 h-3.5 text-primary" />
                           <span className="text-[10px] font-black uppercase tracking-widest">Live Preview Mode</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const Label = ({ children, className }) => (
    <label className={`block text-xs font-medium text-foreground ${className}`}>
        {children}
    </label>
);
