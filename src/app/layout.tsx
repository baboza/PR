import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { SettingsProvider } from "@/components/providers/SettingsProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MSU Music Smart PR",
  description: "Enterprise Digital Signage and Content Management Platform",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-black text-white">
        <AuthProvider>
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
