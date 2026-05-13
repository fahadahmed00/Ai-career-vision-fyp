"use client";

import React, { useRef, useState, useEffect } from "react";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Sparkles, Save, Download, Loader2, Edit3, Eye } from "lucide-react";
import { toast } from "sonner";
import { updateCoverLetter } from "@/actions/cover-letter";
import "@uiw/react-md-editor/markdown-editor.css";

const CoverLetterPreview = ({ content, id }) => {
    const [editedContent, setEditedContent] = useState(content);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setEditedContent(content);
    }, [content]);

    const handleSave = async () => {
        if (!id) return;
        setIsSaving(true);
        try {
            await updateCoverLetter(id, editedContent);
            toast.success("Cover letter pushed to vault!");
        } catch (error) {
            console.error("Failed to save:", error);
            toast.error("Cloud sync failed. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const convertMarkdownToHTML = (markdown) => {
        if (!markdown) return "";
        let html = markdown.replace(/```markdown\s*/g, "");
        html = html.replace(/```\s*/g, "");
        html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
        html = html.replace(/\n/g, "<br/>");
        // Force non-breaking spaces to stop word-merging bug
        html = html.replace(/ /g, "&nbsp;");
        return html;
    };

    const handleDownload = async () => {
        try {
            const html2pdf = (await import("html2pdf.js")).default;
            const element = document.getElementById("cover-letter-pdf");

            if (!element) return;

            const opt = {
                margin: [15, 15, 15, 15],
                filename: "Cover_Letter_Tailored.pdf",
                image: { type: "jpeg", quality: 1 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    letterRendering: false,
                    onclone: (doc) => {
                        const styles = doc.head.querySelectorAll("style, link[rel='stylesheet']");
                        styles.forEach(s => s.remove());
                        doc.querySelectorAll("svg").forEach(svg => svg.remove());
                        doc.querySelectorAll("*").forEach(el => el.removeAttribute("style"));

                        const style = doc.createElement("style");
                        style.innerHTML = `
                            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
                            * { 
                                box-sizing: border-box; 
                                -webkit-print-color-adjust: exact; 
                                text-rendering: geometricPrecision !important;
                            }
                            html, body { 
                                background: #fff !important; 
                                color: #000 !important; 
                                font-family: Arial, sans-serif !important; 
                                margin: 0 !important; 
                                padding: 0 !important; 
                            }
                            #cover-letter-pdf {
                                width: 794px !important;
                                min-height: 1123px !important;
                                padding: 80px 60px !important;
                                background: #fff !important;
                                display: block !important;
                                line-height: 1.6 !important;
                                font-size: 16px !important;
                                color: #000 !important;
                                -webkit-font-variant-ligatures: none !important;
                                font-variant-ligatures: none !important;
                                text-rendering: optimizeLegibility !important;
                            }
                            strong, b { font-weight: bold !important; display: inline !important; }
                            p, div, li {
                                font-family: Arial, sans-serif !important;
                                font-size: 16px !important;
                                word-spacing: 0.15rem !important;
                                letter-spacing: 0.01rem !important;
                                white-space: normal !important;
                                color: #000 !important;
                                display: block !important;
                                margin-bottom: 16px !important;
                            }
                            span { display: inline !important; }
                        `;
                        doc.head.appendChild(style);
                    },
                },
                jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
                pagebreak: { mode: 'avoid-all' }
            };

            await html2pdf().set(opt).from(element).save();
            toast.success("Document downloaded!");
        } catch (error) {
            console.error("PDF generation failed:", error);
            toast.error("Export failed. Please check document content.");
        }
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 items-start pb-20">
            {/* ... Existing Editor Workspace ... */}
            <div className="space-y-6 animate-in fade-in slide-in-from-left-8 duration-700">
                <div className="flex items-center justify-between bg-white/5 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-xl">
                    <div className="flex items-center gap-3 px-2">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Edit3 className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Editor</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button 
                            onClick={handleSave} 
                            disabled={isSaving}
                            className="rounded-full bg-primary hover:bg-primary/90 font-bold px-6 h-10 transition-all shadow-lg hover:shadow-primary/20"
                        >
                            {isSaving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <><Save className="mr-2 h-4 w-4" /> Save Change</>
                            )}
                        </Button>
                        <Button 
                            onClick={handleDownload} 
                            variant="outline"
                            className="rounded-full border-white/10 hover:bg-white/5 font-bold px-6 h-10 transition-all"
                        >
                            <Download className="mr-2 h-4 w-4" /> Export PDF
                        </Button>
                    </div>
                </div>

                <div className="rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-[#0d1117]" data-color-mode="dark">
                    <MDEditor 
                        value={editedContent} 
                        onChange={setEditedContent} 
                        preview="edit" 
                        height={750} 
                        className="bg-transparent border-none"
                    />
                </div>
            </div>

            {/* Live Document Preview */}
            <div className="hidden xl:block space-y-4 animate-in fade-in slide-in-from-right-8 duration-700 delay-300">
                <div className="flex items-center justify-between px-2 mb-2">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-xl">
                            <Eye className="w-5 h-5 text-blue-400" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">Professional Live View</span>
                    </div>
                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                </div>
                
                <div className="relative group">
                    <div className="absolute inset-0 bg-primary/10 rounded-[2.5rem] blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-1000" />
                    <div className="relative bg-white text-black p-12 md:p-16 shadow-2xl rounded-[1.5rem] min-h-[842px] border border-white/5 transition-all duration-500 overflow-hidden">
                        <div className="prose prose-sm max-w-none text-black selection:bg-primary/20">
                            <MDEditor.Markdown 
                                source={editedContent} 
                                style={{ 
                                    background: 'transparent', 
                                    color: 'black',
                                    fontSize: '13px',
                                    lineHeight: '1.7',
                                    fontFamily: 'Inter, sans-serif'
                                }} 
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Hidden PDF Div - SIMPLE STABLE VERSION */}
            <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
                <div
                    id="cover-letter-pdf"
                    dangerouslySetInnerHTML={{ __html: convertMarkdownToHTML(editedContent) }}
                />
            </div>
        </div>
    );
};

export default CoverLetterPreview;
