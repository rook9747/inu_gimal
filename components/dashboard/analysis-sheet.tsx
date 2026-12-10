"use client";

import { useCallback, useRef, useState } from "react";
import { Download, Loader2, RotateCcw, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface AnalysisSheetProps {
  selectedCollege: string | null;
  selectedDepartment: string | null;
  semester: string;
  buttonClassName?: string;
}

export function AnalysisSheet({
  selectedCollege,
  selectedDepartment,
  semester,
  buttonClassName = "",
}: AnalysisSheetProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scopeName =
    selectedCollege && selectedDepartment
      ? `${selectedCollege} > ${selectedDepartment}`
      : selectedCollege
      ? selectedCollege
      : "전체";

  const runAnalysis = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    setContent("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          college: selectedCollege,
          dept: selectedDepartment,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let errMsg = "AI 강의 분석 요청에 실패했습니다.";
        try {
          const errJson = await res.json();
          if (errJson?.error) errMsg = errJson.error;
        } catch {
          // ignore parse error
        }
        throw new Error(errMsg);
      }

      if (!res.body) {
        throw new Error("응답 스트림을 읽을 수 없습니다.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const dataStr = trimmed.slice(5).trim();
          if (!dataStr || dataStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.type === "text-delta" && typeof parsed.delta === "string") {
              setContent((prev) => prev + parsed.delta);
            } else if (parsed.type === "error" && parsed.errorText) {
              throw new Error(parsed.errorText);
            }
          } catch (e) {
            if (e instanceof Error && e.message !== dataStr) {
              // ignore JSON parse errors for non-JSON lines
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(
        err instanceof Error
          ? err.message
          : "AI 분석 중 알 수 없는 오류가 발생했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedCollege, selectedDepartment]);

  const handleOpenAndAnalyze = () => {
    setOpen(true);
    void runAnalysis();
  };

  const handleDownloadMarkdown = () => {
    if (isLoading || !content.trim()) return;

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const timestampStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const sanitizedScope = scopeName
      .replace(/[\s>/\\:*?"<>|]+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");

    const fileName = `수강가이드_${sanitizedScope}_${dateStr}.md`;
    const fileContent = [
      `- 분석 범위: ${scopeName}`,
      `- 학기: ${semester}`,
      `- 분석 일시: ${timestampStr}`,
      `- 사용 모델: gemini-3.1-flash-lite`,
      "",
      "---",
      "",
      content,
    ].join("\n");

    const blob = new Blob(["\uFEFF" + fileContent], {
      type: "text/markdown;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button
        type="button"
        disabled={isLoading}
        onClick={handleOpenAndAnalyze}
        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-[8px] bg-[#0F2942] px-3.5 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#19324B] disabled:cursor-not-allowed disabled:opacity-60 ${buttonClassName}`}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        AI 강의 분석
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-[640px]"
        >
          <SheetHeader className="border-b border-[#E2E8F0] px-6 py-4 pr-12">
            <div className="flex items-center justify-between gap-3">
              <SheetTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0F2942]">
                <Sparkles className="h-4 w-4 text-[#0D9488]" />
                <span>AI 강의 분석 · {scopeName}</span>
              </SheetTitle>
              <button
                type="button"
                disabled={isLoading || !content.trim()}
                onClick={handleDownloadMarkdown}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[12px] font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                .md 다운로드
              </button>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {isLoading && (
              <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[13px] font-medium text-[#0F2942]">
                <Loader2 className="h-4 w-4 animate-spin text-[#0D9488]" />
                <span>Gemini가 분석하고 있어요</span>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-[#FEE2E2] bg-[#FEF2F2] p-4 text-[13px] text-[#BA1A1A]">
                <p className="font-medium">{error}</p>
                <button
                  type="button"
                  onClick={() => void runAnalysis()}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] bg-[#0F2942] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-[#19324B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  다시 시도
                </button>
              </div>
            )}

            {content && (
              <div className="space-y-3 text-[14px] leading-relaxed text-[#0B1C30]">
                <ReactMarkdown
                  remarkPlugins={[[remarkGfm, { singleTilde: false }]]}
                  components={{
                    blockquote: ({ children }) => (
                      <blockquote className="my-2 rounded-r-lg border-l-4 border-[#0D9488] bg-[#F8FAFC] px-3.5 py-2 text-[13px] text-[#0F2942]">
                        {children}
                      </blockquote>
                    ),
                    h1: ({ children }) => (
                      <h1 className="mb-3 border-b border-[#E2E8F0] pb-2 text-[19px] font-bold text-[#0F2942]">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="mt-5 mb-2 text-[15px] font-bold text-[#0F2942]">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="mt-3 mb-1.5 text-[14px] font-bold text-[#0D9488]">
                        {children}
                      </h3>
                    ),
                    p: ({ children }) => (
                      <p className="mb-2 text-[13px] leading-6 text-[#334155]">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-3 list-disc space-y-1 pl-5 text-[13px] text-[#334155]">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 list-decimal space-y-1 pl-5 text-[13px] text-[#334155]">
                        {children}
                      </ol>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-bold text-[#0F2942] tabular-nums">
                        {children}
                      </strong>
                    ),
                    table: ({ children }) => (
                      <div className="my-3 overflow-x-auto rounded-lg border border-[#E2E8F0]">
                        <table className="w-full border-collapse text-left text-[12px]">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                        {children}
                      </thead>
                    ),
                    th: ({ children }) => (
                      <th className="px-3 py-2 font-medium">{children}</th>
                    ),
                    td: ({ children }) => (
                      <td className="border-t border-[#E2E8F0] px-3 py-2 text-[#334155] tabular-nums">
                        {children}
                      </td>
                    ),
                  }}
                >
                  {content}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
