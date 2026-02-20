"use client";

import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Footer } from "@/components/site-footer";
import PublicHeader from "@/components/public-header";


// const inter = Inter({
//   variable: "--font-inter",
//   subsets: ["latin"],
// });
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export default function RootLayout({ children }) {

  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`text-slate-700 dark:text-slate-200 ${poppins.variable} font-sans dark:bg-gray-900 bg-white`}
      >
        <QueryClientProvider client={queryClient}>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <PublicHeader />
            <main className="min-h-screen bg-background text-foreground ">{children}</main>
            <Toaster
              theme="light"
              position="top-right"
              richColors
              expand
              toastOptions={{
                classNameError:
                  "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800",
                classNameSuccess:
                  "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800",
              }}
            />
            {/* <Footer /> */}
          </ThemeProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
