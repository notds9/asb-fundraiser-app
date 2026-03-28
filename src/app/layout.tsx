import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ASB Fundraiser Request Manager",
  description: "Manage and track club fundraiser requests for ASB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Navigation */}
        <nav className="bg-navy text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-8 h-8 bg-carolina rounded-lg flex items-center justify-center font-bold text-sm">
                  ASB
                </div>
                <span className="font-semibold text-lg hidden sm:block">
                  Fundraiser Request Manager
                </span>
              </Link>
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  href="/"
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-navy-light transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-navy-light transition-colors"
                >
                  Settings
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-silver-light py-4">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-silver-dark">
            ASB Fundraiser Request Manager
          </div>
        </footer>
      </body>
    </html>
  );
}
