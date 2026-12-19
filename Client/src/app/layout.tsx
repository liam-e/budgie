import type { Metadata } from "next";
import { Bowlby_One, Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";

// Downloaded when the site is built and served from here, so browsers never contact Google.
const bowlbyOne = Bowlby_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bowlby-one",
});
const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
});

export const metadata: Metadata = {
  title: { default: "Budgie", template: "%s | Budgie" },
  description:
    "A budget tracker that never asks for your bank login, and has no ads or analytics.",
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html
    lang="en-AU"
    className={`${bowlbyOne.variable} ${hankenGrotesk.variable}`}
  >
    <body>
      <Providers>{children}</Providers>
    </body>
  </html>
);

export default RootLayout;
