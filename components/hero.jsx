"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import Image from "next/image";
import { useEffect, useRef } from "react";
// import { use } from "react";
// import React from "react";
// import "@/app/globals.css";

const HeroSection = () => {
    const imageRef = useRef(null);

    useEffect(() => {
        const imageElement = imageRef.current;

        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            const scrollThreshold = 100;

            if (scrollPosition > scrollThreshold) {
                imageElement.classList.add("scrolled");
            }
            else {
                imageElement.classList.remove("scrolled");
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);


    }, []);


    return (
        <section className="w-full pt-36 md:pt-48 pb-10 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-20"></div>
            <div className="space-y-8 text-center px-4">
                <div className="space-y-6 mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-semibold tracking-wide uppercase mb-4 hover:bg-primary/20 transition-colors">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        Introducing AI Career Vision
                    </div>
                    <h1 className="text-5xl font-extrabold md:text-6xl lg:text-7xl xl:text-8xl tracking-tight">
                        Your AI Career Coach for
                        <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-primary animate-pulse"> Professional Success</span>
                    </h1>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl text-lg leading-relaxed">
                        Advance your career with personalized guidance, skill assessment, and AI-powered interview preparation designed just for you.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
                    <Link href="/dashboard">
                        <Button size="lg" className="px-10 py-6 text-lg rounded-full shadow-[0_0_40px_-10px_rgba(var(--primary),0.8)] hover:scale-105 transition-all duration-300">
                            Get Started Instantly
                        </Button>
                    </Link>
                </div>


                <div ref={imageRef} className="hero-image relative mt-16 max-w-5xl mx-auto px-4 z-10 animate-in fade-in zoom-in-95 duration-1000 delay-300">
                    {/* Glowing animated background behind the image */}
                    <div className="absolute inset-0 -z-10 blur-[100px] opacity-40 bg-gradient-to-r from-cyan-500 via-primary to-purple-500 rounded-[3rem] animate-[pulse_4s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
                    
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-white/5 backdrop-blur-md transition-all duration-700 hover:shadow-[0_0_80px_-20px_rgba(var(--primary),0.5)] hover:-translate-y-2 group">
                        
                        {/* Glass reflection sheen effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 z-20 pointer-events-none transform -translate-x-full group-hover:translate-x-full transition-all duration-1000 ease-in-out"></div>
                        
                        {/* Mask to fade out the bottom of the image into the background */}
                        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none"></div>

                        <Image
                            src={"/banner 1.jpg"}
                            width={1280}
                            height={720}
                            alt="Banner AI Career Vision"
                            className="
                                w-full
                                h-[350px] md:h-[450px] lg:h-[550px]
                                object-cover
                                object-top
                                mx-auto 
                                opacity-90
                                transition-all 
                                duration-700 
                                group-hover:opacity-100
                                group-hover:scale-[1.02]
                            "
                            priority
                        />
                    </div>
                </div>

            </div>
        </section>
    )
}

export default HeroSection;
