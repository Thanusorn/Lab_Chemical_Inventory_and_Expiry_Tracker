// app/layout.tsx
import { Providers } from "./providers";
import Navbar from "./components/Navbar";
import "./globals.css"; // ตรวจสอบให้แน่ใจว่าคุณมีไฟล์นี้

export const metadata = {
  title: "Lab Chemical Tracker",
  description: "ระบบจัดการสารเคมีห้องแล็บ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <Providers>
          <Navbar />
          <main style={{ width: "100%" }}>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}