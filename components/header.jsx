import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { Button } from './ui/button'
import { ChevronDown, FileText, GraduationCap, LayoutDashboard, PenBox, StarIcon } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const Header = () => {
    return (
        <header className='fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60'>
            <nav className='container mx-auto flex h-16 items-center justify-between px-4'>
                <Link href="/" className='flex items-center'>
                    <Image
                        src={"/logo 2.jpg"}
                        alt="AI Career Vision Logo"
                        width={150}
                        height={50}
                        className='h-12 py-1 w-auto object-contain'
                    />
                </Link>

                <div className='flex items-center space-x-2 md:space-x-4'>
                    <SignedIn>
                        <Link href={"/dashboard"}>
                            <Button variant={"outline"} className=''>
                                <LayoutDashboard className='h-4 w-4' />
                                <span className='hidden md:block'>Industry Insights</span>

                            </Button>
                        </Link>


                        <DropdownMenu>
                            <DropdownMenuTrigger>
                                <Button>
                                    <StarIcon className='h-4 w-4' />
                                    <span className='hidden md:block'>Growth Tools</span>
                                    <ChevronDown className=' h-4 w-4' />

                                </Button>

                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                    <Link href={'/resume'} className='flex items-center gap-2'>
                                        <FileText className="h-4 w-4" />
                                        <span>Build Resume</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <Link href={'/ai-cover-letter'} className='flex items-center gap-2'>
                                        <PenBox className="h-4 w-4" />
                                        <span>Build Resume</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <Link href={'/interview prep'} className='flex items-center gap-2'>
                                        <GraduationCap className="h-4 w-4" />
                                        <span>Interview Preperaion</span>
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SignedIn>

                    <SignedOut>
                        <SignInButton>
                            <Button variant={"outline"}>Sign In</Button>
                        </SignInButton>
                    </SignedOut>


                    <SignedIn>
                        <UserButton
                            appearance={{
                                elements: {
                                    avatarBox: "w-50 h-50",
                                    userButtonPopoverCard: "shadow-xl",
                                    userPreviewMainIdentifier: "font-bold",
                                },
                            }}
                            afterSignOutUrl='' />
                    </SignedIn>
                </div>
            </nav>




        </header>
    )
}

export default Header
