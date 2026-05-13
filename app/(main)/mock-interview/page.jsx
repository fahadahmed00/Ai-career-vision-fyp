
import { getUserInterviews, generateInterview } from "@/actions/mock-interview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { redirect } from "next/navigation";
import InterviewCard from "./_components/interview-card";

async function InterviewList() {
    const interviews = await getUserInterviews();

    if (!interviews || interviews.length === 0) {
        return (
            <div className="text-center py-10 text-muted-foreground w-full">
                <p>No interviews found. Start a new one!</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {interviews.map((interview) => (
                <InterviewCard
                    key={interview.id}
                    interviewId={interview.id}
                    userId={interview.userId}
                    role={interview.role}
                    type={interview.type}
                    techstack={interview.techstack}
                    createdAt={interview.createdAt}
                    feedbacks={interview.feedbacks}
                />
            ))}
        </div>
    );
}

export default async function MockInterviewPage() {

    async function handleStartInterview(formData) {
        "use server";
        const role = formData.get("role");
        const techstack = formData.get("techstack");
        const level = formData.get("level");
        const type = formData.get("type"); // technical or behavioral
        const amount = 5; // Fixed for now

        if (!role || !techstack) {
            return;
        }

        const { success, interviewId } = await generateInterview({
            role,
            techstack,
            level: level || "Mid-Level",
            type: type || "Technical",
            amount
        });

        if (success) {
            redirect(`/mock-interview/${interviewId}`);
        }
    }

    return (
        <div className="relative py-12 px-4 md:px-10 min-h-screen">
            {/* Ambient Background Glows */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto space-y-12">
                <div className="flex flex-col gap-4">
                    <h1 className="text-5xl md:text-7xl font-black gradient-title tracking-tighter">
                        Mock Interview
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">Practice real-time voice interviews tailored to your specialized role</p>
                </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card className="border-border bg-card/50 backdrop-blur-md shadow-lg h-fit sticky top-24 overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50 z-0 pointer-events-none" />
                        <CardHeader className="relative z-10 border-b border-border/50 pb-6 mb-4">
                            <CardTitle className="text-2xl font-bold tracking-tight">Start New Session</CardTitle>
                            <CardDescription>Configure your voice interview environment</CardDescription>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <form action={handleStartInterview} className="space-y-5">
                                <div className="space-y-2">
                                    <Label className="font-semibold text-foreground/80">Job Role</Label>
                                    <Input name="role" placeholder="e.g. Frontend Developer" required className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                                </div>

                                <div className="space-y-2">
                                    <Label className="font-semibold text-foreground/80">Tech Stack (comma separated)</Label>
                                    <Input name="techstack" placeholder="e.g. React, Node.js" required className="bg-background/50 border-white/10 focus-visible:ring-primary/50" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="font-semibold text-foreground/80">Experience Level</Label>
                                        <Select name="level" defaultValue="Mid-Level">
                                            <SelectTrigger className="bg-background/50 border-white/10">
                                                <SelectValue placeholder="Select Level" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Intern">Intern</SelectItem>
                                                <SelectItem value="Junior">Junior</SelectItem>
                                                <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                                                <SelectItem value="Senior">Senior</SelectItem>
                                                <SelectItem value="Lead">Lead</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="font-semibold text-foreground/80">Interview Type</Label>
                                        <Select name="type" defaultValue="Technical">
                                            <SelectTrigger className="bg-background/50 border-white/10">
                                                <SelectValue placeholder="Select Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Technical">Technical</SelectItem>
                                                <SelectItem value="Behavioral">Behavioral</SelectItem>
                                                <SelectItem value="Mixed">Mixed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Button type="submit" className="w-full mt-4 font-bold tracking-wide relative overflow-hidden group/btn">
                                    <span className="relative z-10">Initialize Interview</span>
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-2xl font-semibold">Recent Interviews</h2>
                    <InterviewList />
                </div>
                </div>
            </div>
        </div>
    );
}
