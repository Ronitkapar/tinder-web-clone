import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tinder | Dating, Make Friends & Meet New People",
  description:
    "With millions of matches to date, Tinder is the world's most popular place to meet new people, spark conversations, and make real connections.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="font-sans antialiased overflow-x-hidden bg-[#F0F2F4] text-[#21262E]">
        {children}
      </body>
    </html>
  );
}
