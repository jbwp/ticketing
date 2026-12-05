import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { getCurrentUser } from "@/lib/current-user";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "GitTix",
  description: "Buy and sell tickets",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="border-2 border-gray-300 rounded-lg m-4">
        <Suspense fallback={<Header currentUser={null} />}>
          <AppHeader />
        </Suspense>
        <main>{children}</main>
      </body>
    </html>
  );
}

async function AppHeader() {
  const currentUser = await getCurrentUser();
  return <Header currentUser={currentUser} />;
}
