import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AI Mock Interviewer | Ace Your Next Interview",
  description: "Upload your resume and get a personalized, AI-driven mock interview experience to practice and improve your interview skills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <main className="main-layout">{children}</main>
      </body>
    </html>
  );
}
