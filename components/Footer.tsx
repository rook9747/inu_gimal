import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="!mt-12 border-t border-[#E2E8F0] py-8 text-[13px] text-[#64748B]">
      <div className="flex flex-wrap items-center justify-end gap-4">
        <div className="flex items-center gap-2.5">
          <a
            href="https://www.inu.ac.kr/inu/index.do"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-medium text-[#0F2942] transition-colors hover:text-[#0D9488] hover:underline"
          >
            인천대학교 홈페이지
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <span aria-hidden="true" className="text-[#94A3B8]">
            ·
          </span>
          <a
            href="https://portal.inu.ac.kr:444/enview/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-medium text-[#0F2942] transition-colors hover:text-[#0D9488] hover:underline"
          >
            인천대학교 포털
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <p className="mt-6 text-center text-[12px] text-[#94A3B8]">
        © 2026 김경록. All rights reserved.
      </p>
    </footer>
  );
}
