"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

const DisplayTechIcons = ({ techStack }) => {
    const techIcons = techStack.map((tech) => {
        const lowerTech = tech.toLowerCase();
        let slug = lowerTech.replace(/[^a-z0-9]/g, "");

        // Manual overrides for common mismatches
        const stackMap = {
            "reactjs": "react",
            "nextjs": "nextdotjs",
            "nodejs": "nodedotjs",
            "express": "express",
            "mongodb": "mongodb",
            "postgresql": "postgresql",
            "postgres": "postgresql",
            "firebase": "firebase",
            "tailwindcss": "tailwindcss",
            "tailwind": "tailwindcss",
            "typescript": "typescript",
            "javascript": "javascript",
            "java": "java",
            "python": "python",
            "c++": "cplusplus",
            "cpp": "cplusplus",
            "c#": "csharp",
            "csharp": "csharp",
            "angular": "angular",
            "vue": "vue",
            "vuejs": "vuedotjs",
            "aws": "amazonaws",
            "dotnet": "dotnet",
            ".net": "dotnet",
        };

        if (stackMap[slug]) {
            slug = stackMap[slug];
        }

        return {
            tech,
            url: `https://cdn.simpleicons.org/${slug}`
        };
    });

    return (
        <div className="flex flex-row items-center">
            {techIcons.slice(0, 3).map(({ tech, url }, index) => (
                <div
                    key={tech}
                    className={cn(
                        "relative group bg-zinc-800 rounded-full p-2 flex items-center justify-center border border-white/10 overflow-hidden shadow-sm",
                        index >= 1 && "-ml-3"
                    )}
                >
                    <Image
                        src={url}
                        alt={tech}
                        width={20}
                        height={20}
                        className="size-5 object-contain"
                        unoptimized
                        onError={(e) => {
                            // If icon fails, fallback to a generic placeholder (or hide it)
                            e.currentTarget.src = "https://cdn.simpleicons.org/codio";
                        }}
                    />
                </div>
            ))}
        </div>
    );
};

export default DisplayTechIcons;
