---
name: "INU 교과목 대시보드"
description: "인천대학교 전체 교과목 현황을 분석·조회하는 1440px 데스크톱 관리자 대시보드 디자인 시스템"
---

## Overview

**INU 교과목 대시보드**는 인천대학교 학사 행정 담당자와 교무·기획 부서가 전체 개설 교과목, 수강 현황, 이수구분·수업방법·시간대별 분포를 한눈에 파악할 수 있도록 설계된 고밀도 데이터 분석 인터페이스입니다.

- **디자인 스타일**: **Corporate / Modern** — 불필요한 장식이나 일러스트를 배제하고, 연회색 캔버스(`#F5F7FA`) 위에 `12px` 모서리의 흰색 카드와 `24px` 균일 간격을 배치해 정보의 위계와 가독성을 극대화합니다.
- **시각적 중심**: 짙은 네이비(`#0F2942`)를 주조색으로 신뢰감과 대학 행정의 정통성을 전달하고, 차분한 틸(`#006A61` / `#0D9488`)을 단일 포인트 컬러로 사용하여 선택 상태·주요 지표·핵심 인터랙션을 강조합니다.

## Colors

라이트 모드 전용 대시보드로 설계되었습니다. 페이지 배경은 연회색(`#F5F7FA`), 모든 데이터 카드는 순백색(`#FFFFFF`)을 사용하여 카드 경계를 명확히 분리합니다. 차트는 서로 명확히 구분되면서도 시각적 피로도가 낮은 차분한 6가지 색상을 사용합니다.

```yaml
colors:
  primary: "#0F2942"
  on-primary: "#FFFFFF"
  primary-container: "#E8EFF7"
  on-primary-container: "#0F2942"
  primary-hover: "#19324B"
  secondary: "#006A61"
  on-secondary: "#FFFFFF"
  secondary-container: "#E6F4F1"
  on-secondary-container: "#004D46"
  teal-accent: "#0D9488"
  surface: "#F5F7FA"
  on-surface: "#0B1C30"
  surface-card: "#FFFFFF"
  on-surface-card: "#0B1C30"
  surface-subtle: "#F8FAFC"
  on-surface-subtle: "#334155"
  surface-hover: "#F1F5F9"
  on-surface-hover: "#0F2942"
  text-muted: "#475569"
  text-subtle: "#64748B"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  positive: "#006A61"
  positive-bg: "#E6F4F1"
  negative: "#BA1A1A"
  negative-bg: "#FEE2E2"
  chart-1: "#0F2942"
  chart-2: "#0D9488"
  chart-3: "#3B82A6"
  chart-4: "#5B6ABF"
  chart-5: "#D9822B"
  chart-6: "#64748B"
```

## Typography

모든 UI 텍스트는 **Noto Sans KR** 단일 서체를 사용합니다. 위계에 따라 제목은 `700`, 라벨 및 테이블 헤더는 `500`, 본문 및 셀 데이터는 `400` 굵기로 고정하며, 모든 수치·백분율·학수번호·시간 데이터에는 `tabular-nums`(고정폭 숫자)를 적용해 열 정렬과 비교 가독성을 유지합니다.

```yaml
typography:
  kpi-value:
    fontFamily: "Noto Sans KR"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
    fontFeature: "'tnum' 1"
  headline-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  title-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: -0.1px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Noto Sans KR"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  mono-num:
    fontFamily: "Noto Sans KR"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
    fontFeature: "'tnum' 1"
```

## Layout & Spacing

데스크톱 `1440px` 기준 고정형 2단 레이아웃을 사용합니다. 좌측 사이드바는 `280px` 고정 폭으로 독립 스크롤이 가능하며, 우측 메인 대시보드 영역(`1160px`)은 `24px` 패딩과 `24px` 행·카드 간격(`card-gap`)을 유지합니다.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  card-gap: 24px
  section-gap: 24px
  page-padding: 24px
  sidebar-width: 280px
```

## Elevation & Depth

과도한 그림자나 테두리 중첩을 피하고, 연회색 배경(`#F5F7FA`)과 순백색 카드(`#FFFFFF`)의 명도 대비를 기본으로 합니다. 모든 카드는 `1px solid #E2E8F0`의 옅은 경계선과 은은한 확산 그림자(`0 1px 3px rgba(15, 41, 66, 0.05), 0 4px 12px rgba(15, 41, 66, 0.03)`)로 지면에서 살짝 떠 있는 느낌을 줍니다. 인터랙티브 차트 툴팁은 짙은 네이비(`#0F2942`) 배경에 높은 그림자를 적용해 즉각적인 시선 집중을 유도합니다.

## Shapes

모든 대시보드 카드와 주요 컨테이너는 `12px` 둥근 모서리(`rounded-card`)를 사용하며, 내부 버튼·검색창·드롭다운은 `8px`, 상태 뱃지와 진행 막대는 `4px` 또는 `full` pill 형태를 사용합니다.

```yaml
rounded:
  xs: 4px
  sm: 6px
  md: 8px
  card: 12px
  full: 9999px
```

## Motion & Micro-interaction

데이터 중심 업무 도구의 특성상 빠르고 절제된 피드백을 제공합니다. 표 행 호버와 사이드바 항목 전환은 `120ms` 내에 즉시 반응하며, 차트 막대 호버 및 툴팁 표시는 `150ms ease-out`으로 부드럽게 전환됩니다.

```yaml
motion:
  hover-quick:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  tooltip-enter:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **어조 및 언어**: 모든 라벨, 차트 제목, 상태 표기는 간결하고 명확한 한국어 행정·학사 표준 용어를 사용합니다(예: "이수구분", "학수번호", "원어강의 비율", "전 학기 대비").
- **수치 표기**: 건수는 `1,248`처럼 천 단위 쉼표를, 비율은 소수점 첫째 자리(`87.4%`)까지 일관되게 표기하며, 증감은 `+3.2%p` 또는 `+4개` 형식으로 방향성과 단위를 명확히 밝힙니다.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Select** → `@components/select.html` — `select-native`, `select-custom`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
