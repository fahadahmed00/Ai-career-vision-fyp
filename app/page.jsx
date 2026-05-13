import HeroSection from "@/components/hero";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faqs } from "@/data/faqs";
import { features } from "@/data/features";
import { howItWorks } from "@/data/howItWorks";
import Link from "next/link";
import { Compass, ShieldCheck, TrendingUp, Award, ArrowRight, Mic } from "lucide-react";

export default function Home() {
  return (
    <div>
      <div className="fixed inset-0 grid-background pointer-events-none opacity-50 z-[-1]"></div>
      <HeroSection />
      
      {/* Features Section */}
      <section className="w-full py-20 lg:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent z-[-1]" />
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Powerful Features for Your Growth</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Everything you need to successfully navigate your career and land your dream job.</p>
          </div>
          {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              return (
                <Card
                  key={index}
                  className="boarder-2 hover:border-primary transition-colors duration-300">

                  <CardContent className="pt-6 text-center flex flex-col items-center">
                    <div className="flex flex-col items-center justify-center">
                      {feature.icon}
                      <h3 className="text-xl font-bold mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );

            })}</div> */}
          <div className="flex flex-wrap justify-center gap-6 max-w-7xl mx-auto">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.2rem)] group flex flex-col items-center text-center p-8 bg-card/60 backdrop-blur-md rounded-[2rem] border border-white/5 shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-500">
                  <div className="[&>svg]:w-8 [&>svg]:h-8 text-primary">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* <section className="w-full py-12 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4xl font-bold">50+</h3>
              <p className="text-muted-foreground">Industries Covered</p>
            </div>

            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4xl font-bold">1000+</h3>
              <p className="text-muted-foreground">Interview Questions</p>
            </div>

            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4xl font-bold">24/7</h3>
              <p className="text-muted-foreground">Ai Support</p>
            </div>

            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4xl font-bold">95%</h3>
              <p className="text-muted-foreground">Sucess Rate</p>
            </div>
          </div>
        </div>
      </section> */}
      <section className="w-full py-20 lg:py-32 relative overflow-hidden bg-black/5 dark:bg-black/20">
        {/* Abstract shapes for background */}
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-in fade-in zoom-in-95 duration-700">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
              Achieve Career Success with AI
            </h2>
            <p className="text-muted-foreground text-lg">Designed to intelligently upgrade every step of your professional journey.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {/* Career Clarity */}
            <div className="group flex flex-col items-center text-center p-8 bg-card/60 backdrop-blur-md rounded-[2rem] border border-white/5 shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-500">
                <Compass className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Career Clarity</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Understand your strengths and the skills needed to advance your career.
              </p>
            </div>

            {/* Confidence Boost */}
            <div className="group flex flex-col items-center text-center p-8 bg-card/60 backdrop-blur-md rounded-[2rem] border border-white/5 shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-500 delay-75">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Confidence Boost</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Gain confidence with guided practice and feedback before real interviews.
              </p>
            </div>

            {/* Professional Growth */}
            <div className="group flex flex-col items-center text-center p-8 bg-card/60 backdrop-blur-md rounded-[2rem] border border-white/5 shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-500 delay-150">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Professional Growth</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Improve your resume, cover letter, and overall profile to stand out in the job market.
              </p>
            </div>

            {/* Skill Improvement */}
            <div className="group flex flex-col items-center text-center p-8 bg-card/60 backdrop-blur-md rounded-[2rem] border border-white/5 shadow-xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-500 delay-200">
                <Award className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Skill Improvement</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Identify gaps with quizzes and AI analysis to continuously enhance your skills.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mock Interview Highlight Section */}
      <section className="w-full py-24 bg-background relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="bg-card/40 backdrop-blur-xl border border-border rounded-[3rem] p-8 md:p-16 lg:p-20 shadow-2xl overflow-hidden relative group">
            {/* Animated accent line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Side: Content */}
              <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-semibold tracking-wide uppercase">
                  <Mic className="w-4 h-4" /> Live Voice AI
                </div>
                
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight">
                  Master your next <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Tech Interview.</span>
                </h2>
                
                <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                  Experience incredibly realistic mock interviews with our cutting-edge Voice AI. Practice your pitch, answer highly technical questions, and get immediate, actionable feedback on your overall performance.
                </p>
                
                <ul className="space-y-4">
                  {[
                    "Real-time voice conversations",
                    "Industry-specific customized questions",
                    "Detailed grading formulation & feedback"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-foreground/80 font-medium">
                      <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <div className="size-2 rounded-full bg-primary animate-pulse" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>

                <Link href="/mock-interview" className="inline-block pt-4">
                  <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-[0_0_30px_-5px_rgba(var(--primary),0.6)] hover:scale-105 transition-all duration-300">
                    Try Mock Interview <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>

              {/* Right Side: Visual Graphic */}
              <div className="relative flex justify-center items-center h-[400px] lg:h-[500px] animate-in fade-in zoom-in-95 duration-1000 delay-200 hidden md:flex">
                {/* AI Avatar / Aura Simulation */}
                <div className="relative flex items-center justify-center w-full h-full max-w-[400px]">
                  {/* Outer breathing rings */}
                  <div className="absolute inset-0 bg-primary/5 rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
                  <div className="absolute inset-8 bg-primary/10 rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] animation-delay-500" />
                  
                  {/* Inner glowing core */}
                  <div className="relative z-10 size-48 md:size-64 bg-gradient-to-tr from-primary to-blue-600 rounded-full flex items-center justify-center shadow-[0_0_80px_rgba(var(--primary),0.6)]">
                    <div className="absolute inset-2 bg-background rounded-full flex items-center justify-center">
                      {/* Audio bars simulation */}
                      <div className="flex items-center gap-1.5 md:gap-2 h-16">
                        {[40, 80, 50, 100, 60].map((height, i) => (
                          <div 
                            key={i} 
                            className="w-2 md:w-3 bg-primary rounded-full animate-pulse" 
                            style={{ 
                              height: `${height}%`,
                              animationDuration: `${0.5 + i * 0.1}s`,
                              animationDelay: `${i * 0.1}s`
                            }} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute top-1/4 -right-4 bg-card p-4 rounded-2xl border border-border shadow-2xl animate-bounce" style={{ animationDuration: '3s' }}>
                    <div className="flex items-center gap-3">
                      <div className="text-4xl text-yellow-500">⭐</div>
                      <div>
                        <p className="text-xs text-muted-foreground font-bold uppercase">Feedback</p>
                        <p className="font-bold text-foreground">Score: 92/100</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute bottom-1/4 -left-4 bg-card p-4 rounded-2xl border border-border shadow-2xl animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                     <div className="flex items-center gap-3">
                      <div className="size-10 rounded-full bg-green-500/20 flex items-center justify-center">
                        <Mic className="size-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-bold uppercase">Status</p>
                        <p className="font-bold text-green-500">Listening...</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-20 lg:py-32 relative">
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">
              Four simple steps to accelerate your career growth with AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 max-w-6xl mx-auto relative">
            {/* Desktop connecting line */}
            <div className="hidden lg:block absolute top-[44px] left-24 right-24 h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent -z-10" />
            
            {howItWorks.map((item, index) => {
              return (
                <div
                  key={index}
                  className="flex flex-col items-center text-center group"
                >
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 bg-primary/10 rounded-full scale-100 group-hover:scale-110 transition-transform duration-500 animate-pulse" />
                    <div className="absolute inset-2 bg-background border-2 border-primary/20 rounded-full flex items-center justify-center text-primary group-hover:border-primary group-hover:text-primary-foreground group-hover:bg-primary transition-all duration-500 shadow-xl z-10">
                       {/* Clone element to force proper sizing of icon if needed, or rely on existing style */}
                       <div className="[&>svg]:w-8 [&>svg]:h-8">{item.icon}</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-2xl mb-3 text-foreground">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="w-full py-20 lg:py-32 bg-black/5 dark:bg-black/20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-lg">
              Find answers to the most common questions about our platform
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`} 
                  className="bg-card/50 backdrop-blur-md border border-border rounded-2xl px-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-300"
                >
                  <AccordionTrigger className="text-left text-lg font-semibold hover:text-primary hover:no-underline py-6">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base leading-relaxed pb-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="w-full pb-20 pt-10 px-4 md:px-8 relative container mx-auto">
        <div className="w-full relative overflow-hidden rounded-[3rem] p-12 md:p-24 text-center border border-white/10 shadow-[0_20px_60px_-15px_rgba(var(--primary),0.3)] group">
          {/* Base Background */}
          <div className="absolute inset-0 bg-background/95 z-[-3]" />
          
          {/* Animated Gradient Meshes */}
          <div className="absolute top-0 right-0 -m-32 w-[30rem] h-[30rem] rounded-full bg-primary/20 blur-[100px] animate-pulse group-hover:bg-primary/30 transition-colors duration-1000 z-[-2]" />
          <div className="absolute bottom-0 left-0 -m-32 w-[30rem] h-[30rem] rounded-full bg-blue-500/20 blur-[100px] animate-pulse group-hover:bg-blue-500/30 transition-colors duration-1000 delay-500 z-[-2]" />
          
          {/* Grid Pattern overlay */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10 z-[-1]" style={{ backgroundImage: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          
          <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-primary/20 text-sm font-semibold tracking-wide uppercase shadow-sm">
                <span className="text-primary">🚀 Take the next leap</span>
            </div>

            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl max-w-3xl text-foreground !leading-tight">
              Ready to Accelerate <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-500 to-purple-500">Your Career?</span>
            </h2>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl text-lg font-medium leading-relaxed">
              Join thousands of professionals advancing their careers with intelligent resumes, AI cover letters, and live mock interview preparation.
            </p>

            <div className="pt-8 relative group inline-block">
              {/* Button Glow shadow */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary via-blue-500 to-purple-500 opacity-60 blur-xl group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 animate-pulse" />
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="relative h-16 px-12 text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-all duration-300 font-bold "
                >
                  Start Your Journey Today <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mt-4 font-medium tracking-wide opacity-80">Free to start • No credit card required</p>
          </div>
        </div>
      </section>
    </div>
  );
}
