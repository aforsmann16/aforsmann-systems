import type { Metadata } from "next";
import { StaffToggle } from "@/components/StaffToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Foster Match",
  description: "See which shelter dogs fit your home before you commit to fostering.",
};

// Phone-first: one column, at most 400px wide, centred (v1-spec.md: no desktop layout yet,
// but the phone layout should still work on a laptop).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans">
        <div className="mx-auto flex min-h-screen max-w-[400px] flex-col bg-white shadow-sm sm:my-5 sm:min-h-0 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-line">
          {children}
          <StaffToggle />
        </div>
      </body>
    </html>
  );
}
