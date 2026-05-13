import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import React from 'react'
import { Button, buttonVariants } from './ui/button'
import { cn } from '@/lib/utils'
import { ChevronDown, FileText, GraduationCap, LayoutDashboard, PenBox, StarIcon, Mic, Sparkles } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { checkUser } from '@/lib/checkUser'

const Header = async () => {

    await checkUser();
    return (
        <header className='fixed top-0 w-full border-b border-white/5 bg-background/40 backdrop-blur-2xl z-50 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.1)]'>
            <nav className='container mx-auto flex h-20 items-center justify-between px-4 md:px-8'>
                <Link href="/" className="flex items-center gap-3 group">
                    {/* Animated Geometric Logo Icon */}
                    <div className="relative w-10 h-10 flex items-center justify-center">
                        {/* Outer rotating frame */}
                        <div className="absolute inset-0 bg-primary/20 rounded-xl rotate-45 group-hover:rotate-90 transition-transform duration-700 ease-in-out"></div>
                        {/* Inner glowing core */}
                        <div className="absolute inset-[3px] bg-gradient-to-tr from-primary to-blue-500 rounded-lg rotate-45 group-hover:rotate-[135deg] transition-transform duration-700 ease-in-out shadow-[0_0_20px_rgba(var(--primary),0.5)]"></div>
                        {/* Floating star */}
                        <Sparkles className="w-5 h-5 text-white z-10 animate-pulse group-hover:scale-110 transition-transform duration-300" />
                    </div>

                    {/* Animated Typography */}
                    <div className="flex flex-col justify-center ml-0.5">
                        <span className="text-xl font-extrabold tracking-tight leading-none text-foreground transition-all duration-500">
                            AI Career<span className="text-primary group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-cyan-400 transition-all duration-500">Vision</span>
                        </span>
                        <span className="text-[0.65rem] font-bold text-muted-foreground tracking-[0.2em] uppercase leading-none mt-1.5 group-hover:text-primary transition-colors duration-300">
                            Smart Assistant
                        </span>
                    </div>
                </Link>

                <div className='flex items-center gap-1 md:gap-2'>
                    {/* User Auth Section */}
                    <div suppressHydrationWarning className="flex items-center gap-1 md:gap-2">
                        <SignedIn>
                            {/* Dashboard Link */}
                            <Link href="/dashboard" className="hidden md:flex">
                                <Button variant="ghost" className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all rounded-full px-4 font-medium text-sm">
                                    <LayoutDashboard className='h-4 w-4 opacity-60' />
                                    <span>Industry Insights</span>
                                </Button>
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5 data-[state=open]:bg-white/5 data-[state=open]:text-foreground transition-all rounded-full px-4 font-medium text-sm focus-visible:ring-0">
                                        <StarIcon className='h-4 w-4 opacity-60' />
                                        <span className='hidden sm:block'>Growth Tools</span>
                                        <ChevronDown className='h-3 w-3 opacity-60' />
                                    </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent align="end" className="w-56 p-1.5 mt-2 rounded-2xl bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
                                    <DropdownMenuItem asChild className="mb-0.5 rounded-xl cursor-pointer hover:bg-white/10 focus:bg-white/10 transition-colors px-3 py-2.5 outline-none">
                                        <Link href='/interview' className='flex items-center gap-3 group/item'>
                                            <GraduationCap className="h-4 w-4 text-muted-foreground group-hover/item:text-blue-400 transition-colors" />
                                            <span className="font-medium text-sm text-foreground/90 group-hover/item:text-foreground">Skill Assessment</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuItem asChild className="mb-0.5 rounded-xl cursor-pointer hover:bg-white/10 focus:bg-white/10 transition-colors px-3 py-2.5 outline-none">
                                        <Link href='/resume' className='flex items-center gap-3 group/item'>
                                            <FileText className="h-4 w-4 text-muted-foreground group-hover/item:text-purple-400 transition-colors" />
                                            <span className="font-medium text-sm text-foreground/90 group-hover/item:text-foreground">Build Resume</span>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="mb-0.5 rounded-xl cursor-pointer hover:bg-white/10 focus:bg-white/10 transition-colors px-3 py-2.5 outline-none">
                                        <Link href='/ai-cover-letter' className='flex items-center gap-3 group/item'>
                                            <PenBox className="h-4 w-4 text-muted-foreground group-hover/item:text-emerald-400 transition-colors" />
                                            <span className="font-medium text-sm text-foreground/90 group-hover/item:text-foreground">AI Cover Letter</span>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl cursor-pointer bg-primary/5 hover:bg-primary/15 focus:bg-primary/15 transition-colors px-3 py-2.5 border border-primary/10 mt-1 outline-none">
                                        <Link href='/mock-interview' className='flex items-center gap-3 group/item'>
                                            <Mic className="h-4 w-4 text-primary" />
                                            <span className="font-medium text-sm text-primary">AI Voice Interview</span>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <div className="pl-4 ml-2 border-l border-white/10 flex items-center">
                                <UserButton
                                    appearance={{
                                        elements: {
                                            avatarBox: "w-8 h-8 rounded-full border border-white/20 hover:border-primary transition-all",
                                            userButtonPopoverCard: "shadow-2xl rounded-2xl bg-card border-white/10",
                                            userPreviewMainIdentifier: "font-semibold text-sm",
                                        },
                                    }}
                                    afterSignOutUrl='/' 
                                />
                            </div>
                        </SignedIn>

                        <SignedOut>
                            <SignInButton mode="modal">
                                <Button className="h-9 rounded-full px-6 text-sm font-semibold shadow-lg hover:shadow-primary/20 hover:scale-105 transition-all bg-primary text-primary-foreground">
                                    Sign In
                                </Button>
                            </SignInButton>
                        </SignedOut>
                    </div>
                </div>
            </nav>
        </header>
    )
}

export default Header
