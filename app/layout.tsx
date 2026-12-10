import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "인천대학교 전체 교과목 대시보드 | INU",
  description: "인천대학교에서 개설된 모든 교과목을 분석하고 조회하는 관리자 대시보드",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F5F7FA] font-sans text-[#0B1C30] antialiased">
        {children}
      </body>
    </html>
  );
}
