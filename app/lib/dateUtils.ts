// Calendar cells hold a day on the calendar. Convert stored instants to JST separately.
export function formatLocalDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Japan uses UTC+09:00 year-round.
export function formatDateInput(instant: Date) {
  return new Date(instant.getTime() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

export function japanTime(day: string, time: string) {
  return new Date(`${day}T${time}:00+09:00`);
}

export function todayInJapan() {
  const [year, month, day] = formatDateInput(new Date()).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function shiftsPath(day: string) {
  const [year, month, selected] = day.split("-").map(Number);
  return `/shifts?year=${year}&month=${month}&selected=${selected}`;
}
