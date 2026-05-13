import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "sonner";


const inter = Inter({ subsets: ["latin"] });


export const metadata = {
  title: "AI Career Vision",
  description: "AI Career Vision is an AI-powered career assistant providing personalized industry insights, skill assessments, AI mock interviews, and intelligent resume building tools.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider appearance={{
      baseTheme: dark
    }}>



      <html lang="en" suppressHydrationWarning>
        <body
          className={`${inter.className}`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {/* Header */}
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster richColors />
            {/* Footer */}
            {/* <footer className="bg-muted/50 py-12">
              <div className="container mx-auto px-4 text-center text-gray-200">
                <p>Created By Malik Shahzaib ❤️</p>
              </div>
            </footer> */}

            <footer className="bg-muted/50 py-12">
              <div className="container mx-auto px-4 text-center text-gray-200 space-y-2">
                <p className="text-lg font-semibold">AI Career Vision - Final Year Project</p>
                <p>Created by <span className="font-bold">Malik Shahzaib</span> & <span className="font-bold">Fahad Ahmed</span></p>
                <p className="text-sm text-gray-400">Supervised by Dr. Arshad Iqbal</p>
                <p className="text-sm text-gray-400">© {new Date().getFullYear()} All rights reserved</p>
              </div>
            </footer>


          </ThemeProvider>

        </body>
      </html>
    </ClerkProvider>
  );
}
