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
  title: "User Admin Panel",
  description: "User management administration panel",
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
      <body className="min-h-full flex">
        <nav className="w-56 bg-gray-800 text-white flex flex-col min-h-screen">
          <div className="p-4 border-b border-gray-700">
            <h1 className="text-lg font-bold">Admin Panel</h1>
          </div>
          <ul className="flex-1 p-2 space-y-1">
            <li>
              <Link
                href="/"
                className="block px-3 py-2 rounded hover:bg-gray-700 transition-colors"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/users"
                className="block px-3 py-2 rounded hover:bg-gray-700 transition-colors"
              >
                Users
              </Link>
            </li>
            <li>
              <Link
                href="/users/new"
                className="block px-3 py-2 rounded hover:bg-gray-700 transition-colors"
              >
                Add User
              </Link>
            </li>
          </ul>
          <div className="p-4 border-t border-gray-700 text-xs text-gray-400">
            User Admin v1.0
          </div>
        </nav>
        <main className="flex-1 p-8">{children}</main>
      </body>
    </html>
  );
}
