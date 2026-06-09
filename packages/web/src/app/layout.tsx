import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import AmplifyProvider from "@/components/AmplifyProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SST Base Template",
  description: "SST + Next.js + Cognito + Amplify starter template",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AmplifyProvider>
          <AuthProvider>{children}</AuthProvider>
        </AmplifyProvider>
      </body>
    </html>
  );
}
