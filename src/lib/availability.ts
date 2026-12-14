import { prisma } from "@/lib/prisma";

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  slots: string[]; // ["10:00", ...]
}

function formatDateYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function getAvailableSlotsForDate(
  dateStr: string
): Promise<string[]> {
  const target = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(target.getTime())) return [];

  const dayOfWeek = target.getDay();

  const [weekly, override, booked] = await Promise.all([
    prisma.weeklyAvailability.findUnique({ where: { dayOfWeek } }),
    prisma.dateOverride.findUnique({ where: { date: dateStr } }),
    prisma.appointment.findMany({
      where: {
        date: dateStr,
        status: { not: "CANCELED" },
      },
      select: { time: true },
    }),
  ]);

  if (override?.isBlocked) return [];

  let baseSlots: string[] = [];
  if (override?.customSlots) {
    try {
      baseSlots = JSON.parse(override.customSlots);
    } catch {
      baseSlots = [];
    }
  } else if (weekly?.isOpen) {
    try {
      baseSlots = JSON.parse(weekly.timeSlots);
    } catch {
      baseSlots = [];
    }
  }

  const bookedSet = new Set(booked.map((b) => b.time));

  // Si la date est aujourd'hui, masquer les créneaux déjà passés
  const now = new Date();
  const todayStr = formatDateYMD(now);
  const currentHM = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  return baseSlots
    .filter((slot) => !bookedSet.has(slot))
    .filter((slot) => (dateStr === todayStr ? slot > currentHM : true))
    .sort();
}

export async function getUpcomingAvailability(
  days = 45
): Promise<DayAvailability[]> {
  const now = new Date();
  const startStr = formatDateYMD(now);
  const dates: string[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    dates.push(formatDateYMD(d));
  }

  const endStr = dates[dates.length - 1];

  const [weeklyList, overrides, booked] = await Promise.all([
    prisma.weeklyAvailability.findMany(),
    prisma.dateOverride.findMany({
      where: { date: { gte: startStr, lte: endStr } },
    }),
    prisma.appointment.findMany({
      where: {
        date: { gte: startStr, lte: endStr },
        status: { not: "CANCELED" },
      },
      select: { date: true, time: true },
    }),
  ]);

  const weeklyMap = new Map<number, { isOpen: boolean; slots: string[] }>();
  for (const w of weeklyList) {
    let slots: string[] = [];
    try {
      slots = JSON.parse(w.timeSlots);
    } catch {
      slots = [];
    }
    weeklyMap.set(w.dayOfWeek, { isOpen: w.isOpen, slots });
  }

  const overrideMap = new Map(overrides.map((o) => [o.date, o]));
  const bookedByDate = new Map<string, Set<string>>();
  for (const b of booked) {
    if (!bookedByDate.has(b.date)) bookedByDate.set(b.date, new Set());
    bookedByDate.get(b.date)!.add(b.time);
  }

  const currentHM = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  const result: DayAvailability[] = [];

  for (const dateStr of dates) {
    const ov = overrideMap.get(dateStr);
    if (ov?.isBlocked) continue;

    const d = new Date(`${dateStr}T12:00:00`);
    const dayOfWeek = d.getDay();
    let baseSlots: string[] = [];

    if (ov?.customSlots) {
      try {
        baseSlots = JSON.parse(ov.customSlots);
      } catch {
        baseSlots = [];
      }
    } else {
      const w = weeklyMap.get(dayOfWeek);
      if (w?.isOpen) baseSlots = w.slots;
    }

    const bookedSet = bookedByDate.get(dateStr) || new Set<string>();
    const openSlots = baseSlots
      .filter((s) => !bookedSet.has(s))
      .filter((s) => (dateStr === startStr ? s > currentHM : true))
      .sort();

    if (openSlots.length > 0) {
      result.push({ date: dateStr, slots: openSlots });
    }
  }

  return result;
}
