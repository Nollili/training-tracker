import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "PerformanceLab",
  description: "Athlete performance tracking"
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
