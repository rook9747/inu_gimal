"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, Search, Sparkles, X } from "lucide-react";

export interface SidebarCollegeNode {
  name: string;
  departments: string[];
}

interface SidebarProps {
  colleges: SidebarCollegeNode[];
  selectedCollege: string | null;
  selectedDepartment: string | null;
  onSelect: (college: string | null, department: string | null) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

function normalizeForSearch(text: string): string {
  return text.replace(/\s+/g, "").toLowerCase();
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const normQuery = normalizeForSearch(query);
  if (!normQuery) return text;

  // 띄어쓰기를 무시한 매칭 구간을 원본 문자열 인덱스로 매핑
  const indexMap: number[] = [];
  let normText = "";
  for (let i = 0; i < text.length; i++) {
    if (!/\s/.test(text[i])) {
      indexMap.push(i);
      normText += text[i].toLowerCase();
    }
  }

  const matchStart = normText.indexOf(normQuery);
  if (matchStart === -1) return text;

  const origStart = indexMap[matchStart];
  const origEnd = indexMap[matchStart + normQuery.length - 1] + 1;

  return (
    <>
      {text.slice(0, origStart)}
      <span className="font-bold text-[#0D9488]">
        {text.slice(origStart, origEnd)}
      </span>
      {text.slice(origEnd)}
    </>
  );
}

export function Sidebar({
  colleges,
  selectedCollege,
  selectedDepartment,
  onSelect,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const isAllSelected = selectedCollege === null && selectedDepartment === null;
  const [searchQuery, setSearchQuery] = useState("");

  // '교양'을 '전체' 바로 아래(맨 위)로 배치하고 나머지 대학 순서는 유지
  const orderedColleges = useMemo(() => {
    const liberalArts = colleges.filter((c) => c.name === "교양");
    const others = colleges.filter((c) => c.name !== "교양");
    return [...liberalArts, ...others];
  }, [colleges]);

  // 기본값은 모두 펼친 상태 (명시적으로 true인 경우만 접힘)
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});

  const normQuery = normalizeForSearch(searchQuery);
  const isSearching = normQuery.length > 0;

  const filteredColleges = useMemo(() => {
    if (!isSearching) return orderedColleges;

    const result: SidebarCollegeNode[] = [];
    for (const college of orderedColleges) {
      const collegeMatches = normalizeForSearch(college.name).includes(normQuery);
      if (collegeMatches) {
        result.push(college);
        continue;
      }

      const matchingDepts = college.departments.filter((d) =>
        normalizeForSearch(d).includes(normQuery)
      );
      if (matchingDepts.length > 0) {
        result.push({ name: college.name, departments: matchingDepts });
      }
    }
    return result;
  }, [orderedColleges, isSearching, normQuery]);

  const isCollegeExpanded = (collegeName: string) => {
    if (isSearching) return true;
    if (selectedCollege === collegeName && selectedDepartment !== null) {
      return true;
    }
    return !collapsedMap[collegeName];
  };

  const areAllExpanded = orderedColleges.every((c) => isCollegeExpanded(c.name));

  const toggleAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextCollapsed = areAllExpanded;
    const nextMap: Record<string, boolean> = {};
    for (const c of orderedColleges) {
      nextMap[c.name] = nextCollapsed;
    }
    setCollapsedMap(nextMap);
  };

  const toggleCollege = (e: React.MouseEvent, collegeName: string) => {
    e.stopPropagation();
    setCollapsedMap((prev) => ({
      ...prev,
      [collegeName]: !prev[collegeName],
    }));
  };

  return (
    <>
      {isCollapsed && onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="사이드 메뉴 펼치기"
          title="사이드 메뉴 펼치기"
          className="fixed left-4 top-4 z-40 flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F2942] shadow-md transition-all duration-200 hover:bg-[#F1F5F9]"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[280px] flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-300 ease-in-out ${
          isCollapsed ? "-translate-x-full" : "translate-x-0"
        }`}
      >
        {/* 상단 로고 및 타이틀 */}
        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#0F2942]/5">
              <Image
                src="/INU.png"
                alt="인천대학교 로고"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold tracking-tight text-[#0F2942]">
                INU 교과목 대시보드
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">
                인천대학교 학사 데이터 분석
              </p>
            </div>
          </div>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="사이드 메뉴 접기"
              title="사이드 메뉴 접기"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F2942]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

      {/* 고정 검색창 */}
      <div className="border-b border-[#E2E8F0] px-3 py-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="대학·학과 검색"
            aria-label="대학·학과 검색"
            className="h-9 w-full rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] pl-8 pr-8 text-[13px] text-[#0B1C30] placeholder:text-[#64748B] focus:border-[#0F2942] focus:bg-white focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F2942]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Link
          href="/timetable"
          className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#0D9488] px-3 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#006A61]"
        >
          <Sparkles className="h-4 w-4" />
          AI 시간표 메이커
        </Link>
      </div>

      {/* 트리 내비게이션 */}
      <nav
        aria-label="단과대학 및 학과 목록"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div
          className={`relative mb-3 flex w-full items-center justify-between rounded-lg transition-colors ${
            isAllSelected
              ? "bg-[#E8EFF7] text-[#0F2942]"
              : "text-[#334155] hover:bg-[#F1F5F9]"
          }`}
        >
          {isAllSelected && (
            <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-[#0F2942]" />
          )}
          <button
            type="button"
            onClick={() => onSelect(null, null)}
            className="flex-1 px-3 py-2 text-left text-[13px] font-bold"
          >
            전체
          </button>
          <button
            type="button"
            onClick={toggleAll}
            aria-label={areAllExpanded ? "모든 대학 접기" : "모든 대학 펼치기"}
            className="mr-1.5 flex h-7 w-7 items-center justify-center rounded text-[12px] text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F2942]"
          >
            {areAllExpanded ? "▾" : "▸"}
          </button>
        </div>

        {filteredColleges.length === 0 ? (
          <p className="px-3 py-6 text-center text-[13px] text-[#64748B]">
            검색 결과가 없습니다
          </p>
        ) : (
          <div className="space-y-4">
            {filteredColleges.map((college) => {
              const isCollegeSelected =
                selectedCollege === college.name && selectedDepartment === null;
              const expanded = isCollegeExpanded(college.name);

              return (
                <div key={college.name}>
                  <div
                    className={`relative flex w-full items-center justify-between rounded-lg transition-colors ${
                      isCollegeSelected
                        ? "bg-[#E8EFF7] text-[#0F2942]"
                        : "text-[#0F2942] hover:bg-[#F1F5F9]"
                    }`}
                  >
                    {isCollegeSelected && (
                      <span className="absolute inset-y-1 left-0 w-1 rounded-r bg-[#0F2942]" />
                    )}
                    <button
                      type="button"
                      onClick={() => onSelect(college.name, null)}
                      className="flex-1 truncate px-3 py-1.5 text-left text-[13px] font-bold"
                    >
                      {highlightMatch(college.name, searchQuery)}
                    </button>
                    {college.departments.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => toggleCollege(e, college.name)}
                        aria-label={
                          expanded
                            ? `${college.name} 학과 목록 접기`
                            : `${college.name} 학과 목록 펼치기`
                        }
                        className="mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-[12px] text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F2942]"
                      >
                        {expanded ? "▾" : "▸"}
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-in-out ${
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <ul className="overflow-hidden pl-3">
                      <div className="mt-1 space-y-0.5">
                        {college.departments.map((dept) => {
                          const isDeptSelected =
                            selectedCollege === college.name &&
                            selectedDepartment === dept;

                          return (
                            <li key={`${college.name}-${dept}`}>
                              <button
                                type="button"
                                onClick={() => onSelect(college.name, dept)}
                                className={`relative flex w-full items-center rounded-lg py-1.5 pl-3 pr-2 text-left text-[13px] transition-colors ${
                                  isDeptSelected
                                    ? "bg-[#E8EFF7] font-bold text-[#0F2942]"
                                    : "font-normal text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
                                }`}
                              >
                                {isDeptSelected && (
                                  <span className="absolute inset-y-1 left-0 w-1 rounded-r bg-[#0F2942]" />
                                )}
                                {highlightMatch(dept, searchQuery)}
                              </button>
                            </li>
                          );
                        })}
                      </div>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </aside>
    </>
  );
}
