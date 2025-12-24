// app/layout.tsx
import "./globals.css";
import Header from "../components/header";
import { Oswald } from "next/font/google";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-oswald",
});

export const metadata = {
  title: "CarvoHub",
  description: "Fuel bill tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={oswald.variable}>
      <body className="min-h-dvh bg-[#070A12] text-white antialiased">
        <Header />
        <main className="mx-auto w-full max-w-xl px-4 pb-10 pt-6">
          {children}
        </main>
      </body>
    </html>
  );
}
