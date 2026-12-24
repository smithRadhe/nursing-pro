export type VaccineDoseOffset = { days?: number; weeks?: number; months?: number };
export type PlannedVaccineDose = { interval: string; date: Date };

export const vaccineSchedules: Record<string, VaccineDoseOffset[]> = {
  "rabies-im": [{ days: 0 }, { days: 3 }, { days: 7 }, { days: 14 }, { days: 28 }],
  "rabies-id": [{ days: 0 }, { days: 3 }, { days: 7 }, { days: 28 }],
  "hep-b-adult": [{ days: 0 }, { months: 1 }, { months: 6 }],
  "hep-a": [{ days: 0 }, { months: 6 }],
  "hep-b-child": [{ days: 0 }, { weeks: 6 }, { weeks: 10 }, { weeks: 14 }],
};

function parseLocalDate(dateText: string, fieldName: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    throw new Error(`Select a valid ${fieldName}.`);
  }
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error(`Select a valid ${fieldName}.`);
  }
  return date;
}

export function addCalendarMonths(source: Date, months: number): Date {
  if (!Number.isInteger(months) || months < 0) throw new Error("Month offset must be a non-negative whole number.");
  const date = new Date(source);
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(originalDay, lastDay));
  return date;
}

export function buildVaccineSchedule(firstDoseDate: string, scheduleId: string): PlannedVaccineDose[] {
  const start = parseLocalDate(firstDoseDate, "first dose date");
  const schedule = vaccineSchedules[scheduleId];
  if (!schedule) throw new Error("Choose a supported vaccine schedule.");

  return schedule.map((offset) => {
    const date = offset.months ? addCalendarMonths(start, offset.months) : new Date(start);
    if (offset.days) date.setDate(date.getDate() + offset.days);
    if (offset.weeks) date.setDate(date.getDate() + offset.weeks * 7);
    const interval = offset.months
      ? `${offset.months} calendar month${offset.months === 1 ? "" : "s"}`
      : offset.weeks
        ? `${offset.weeks} weeks`
        : `Day ${offset.days ?? 0}`;
    return { interval, date };
  });
}

export function calculateEdd(lmpDate: string, cycleLength: number, now = new Date()): Date {
  const lmp = parseLocalDate(lmpDate, "last menstrual period date");
  if (!Number.isInteger(cycleLength) || cycleLength < 20 || cycleLength > 45) {
    throw new Error("Enter a whole-number usual cycle length between 20 and 45 days.");
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lmpDay = new Date(lmp.getFullYear(), lmp.getMonth(), lmp.getDate());
  if (lmpDay > today) throw new Error("LMP date cannot be in the future.");
  lmp.setDate(lmp.getDate() + 280 + (cycleLength - 28));
  return lmp;
}
