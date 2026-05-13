
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import DisplayTechIcons from "./tech-icons";
import { cn } from "@/lib/utils";
import { Calendar, Star } from "lucide-react";

const interviewCovers = [
    "/covers/adobe.png",
    "/covers/amazon.png",
    "/covers/facebook.png",
    "/covers/hostinger.png",
    "/covers/pinterest.png",
    "/covers/quora.png",
    "/covers/reddit.png",
    "/covers/skype.png",
    "/covers/spotify.png",
    "/covers/telegram.png",
    "/covers/tiktok.png",
    "/covers/yahoo.png",
];

function getRandomInterviewCover() {
    const randomIndex = Math.floor(Math.random() * interviewCovers.length);
    return interviewCovers[randomIndex];
}

const InterviewCard = ({
    interviewId,
    userId,
    role,
    type,
    techstack,
    createdAt,
    feedbacks
}) => {
    const feedback = feedbacks && feedbacks.length > 0 ? feedbacks[0] : null;

    const normalizedType = /mix/gi.test(type) ? "Mixed" : type;

    const badgeColor =
        {
            Behavioral: "bg-indigo-600 text-white",
            Mixed: "bg-purple-600 text-white",
            Technical: "bg-zinc-800 text-white",
        }[normalizedType] || "bg-zinc-800 text-white";

    const formattedDate = format(new Date(feedback?.createdAt || createdAt || Date.now()), "MMM d, yyyy");

    return (
        <div className="card-border w-full min-h-96 border-gradient p-0.5 rounded-2xl bg-gradient-to-b from-gray-700 to-transparent">
            <div className="card-interview dark-gradient rounded-2xl min-h-full flex flex-col p-6 relative overflow-hidden gap-10 justify-between bg-black/90">
                <div>
                    {/* Type Badge */}
                    <div
                        className={cn(
                            "absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg z-10",
                            badgeColor
                        )}
                    >
                        <p className="badge-text text-sm font-semibold capitalize">{normalizedType}</p>
                    </div>

                    {/* Cover Image */}
                    <div className="relative size-[90px] rounded-full overflow-hidden border-2 border-white/10">
                        <Image
                            src={getRandomInterviewCover()}
                            alt="cover-image"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Interview Role */}
                    <h3 className="mt-5 capitalize text-2xl font-semibold text-white">{role} Interview</h3>

                    {/* Date & Score */}
                    <div className="flex flex-row gap-5 mt-3">
                        <div className="flex flex-row gap-2 items-center text-gray-400">
                            <Calendar className="size-5" />
                            <p className="text-sm font-medium">{formattedDate}</p>
                        </div>

                        <div className="flex flex-row gap-2 items-center text-gray-400">
                            <Star className="size-5 fill-yellow-400 text-yellow-400" />
                            <p className="text-sm font-medium">{feedback?.totalScore || "---"}/100</p>
                        </div>
                    </div>

                    {/* Feedback or Placeholder Text */}
                    <p className="line-clamp-2 mt-5 text-gray-400 text-sm leading-relaxed">
                        {feedback?.finalAssessment ||
                            "You haven't taken this interview yet. Take it now to improve your skills."}
                    </p>
                </div>

                <div className="flex flex-row justify-between items-end gap-2">
                    <DisplayTechIcons techStack={techstack} />

                    <Link
                        href={
                            feedback
                                ? `/mock-interview/${interviewId}/feedback`
                                : `/mock-interview/${interviewId}`
                        }
                    >
                        <Button className="w-fit bg-white text-black hover:bg-gray-200 rounded-full font-bold px-6 py-2 cursor-pointer transition-colors shadow-md">
                            {feedback ? "Check Feedback" : "Start"}
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default InterviewCard;
