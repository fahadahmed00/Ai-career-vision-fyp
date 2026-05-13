import { getResume } from "@/actions/resume";
import ResumeBuilder from "./_components/resume-builder";

export default async function ResumePage() {
    const resume = await getResume();

    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="max-w-7xl mx-auto">
                <ResumeBuilder initialContent={resume?.content} />
            </div>
        </div>
    );
}
