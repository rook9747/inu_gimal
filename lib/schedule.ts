export interface ScheduleSlot {
  day: string;
  start: string;
  end: string;
  room: string;
}

/**
 * 요일/시간 문자열(예: "[15-119:목(18:00~19:15)(19:25~20:40)]")을
 * [{ day, start, end, room }] 배열로 파싱합니다.
 * 시간 정보가 없으면 빈 배열을 반환합니다.
 */
export function parseScheduleTimes(scheduleTimes: string | null | undefined): ScheduleSlot[] {
  if (!scheduleTimes || !scheduleTimes.trim()) {
    return [];
  }

  const slots: ScheduleSlot[] = [];
  // 대괄호 블록 또는 전체 문자열에서 "강의실:요일(시작~종료)..." 패턴 추출
  const blockRegex = /([^[\]:]+):([월화수목금토])((?:\(\d{2}:\d{2}~\d{2}:\d{2}\))+)/g;
  let blockMatch: RegExpExecArray | null;

  while ((blockMatch = blockRegex.exec(scheduleTimes)) !== null) {
    const room = blockMatch[1].trim();
    const day = blockMatch[2];
    const timesPart = blockMatch[3];

    const timeRegex = /\((\d{2}:\d{2})~(\d{2}:\d{2})\)/g;
    let timeMatch: RegExpExecArray | null;
    while ((timeMatch = timeRegex.exec(timesPart)) !== null) {
      slots.push({
        day,
        start: timeMatch[1],
        end: timeMatch[2],
        room,
      });
    }
  }

  // 강의실 prefix 없이 "목(18:00~19:15)" 형태만 있는 경우 폴백
  if (slots.length === 0) {
    const fallbackRegex = /([월화수목금토])((?:\(\d{2}:\d{2}~\d{2}:\d{2}\))+)/g;
    let fbMatch: RegExpExecArray | null;
    while ((fbMatch = fallbackRegex.exec(scheduleTimes)) !== null) {
      const day = fbMatch[1];
      const timeRegex = /\((\d{2}:\d{2})~(\d{2}:\d{2})\)/g;
      let timeMatch: RegExpExecArray | null;
      while ((timeMatch = timeRegex.exec(fbMatch[2])) !== null) {
        slots.push({
          day,
          start: timeMatch[1],
          end: timeMatch[2],
          room: "",
        });
      }
    }
  }

  return slots;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((v) => Number.parseInt(v, 10));
  return h * 60 + m;
}

/**
 * 두 강좌의 시간이 겹치는지 검사합니다.
 * 시간 정보가 없는 강좌('시간 없음')는 겹침 검사에서 제외합니다.
 */
export function hasConflict(
  a: string | ScheduleSlot[] | null | undefined,
  b: string | ScheduleSlot[] | null | undefined
): boolean {
  const slotsA = Array.isArray(a) ? a : parseScheduleTimes(a);
  const slotsB = Array.isArray(b) ? b : parseScheduleTimes(b);

  if (slotsA.length === 0 || slotsB.length === 0) {
    return false;
  }

  for (const sa of slotsA) {
    const startA = toMinutes(sa.start);
    const endA = toMinutes(sa.end);
    for (const sb of slotsB) {
      if (sa.day !== sb.day) continue;
      const startB = toMinutes(sb.start);
      const endB = toMinutes(sb.end);
      if (startA < endB && startB < endA) {
        return true;
      }
    }
  }

  return false;
}
