
"use client";

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, AuthGuard } from '@/hooks/use-auth';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet"></link>
        <meta name="theme-color" content="#3F51B5" />
        <title>ShotMaker</title>
        <meta name="description" content="A collaborative video scripting and production tool with AI assistance." />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
            <AuthGuard>
                {children}
            </AuthGuard>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
