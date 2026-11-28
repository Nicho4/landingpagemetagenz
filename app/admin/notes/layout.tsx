import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Moderasi Dinding Kenangan",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminNotesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
