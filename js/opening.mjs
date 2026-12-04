const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const minutesPerDay = 24 * 60;

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function createOpeningStatus(schedule, timeZone) {
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const periods = schedule.flatMap(({ days, open, close }) => {
    const start = toMinutes(open);
    const end = toMinutes(close);
    return days.map((day) => ({ day, start, end: end < start ? end + minutesPerDay : end, close }));
  });

  return (now = new Date()) => {
    const parts = Object.fromEntries(localTime.formatToParts(now).map(({ type, value }) => [type, value]));
    const minute = Number(parts.hour) * 60 + Number(parts.minute);
    const yesterday = days[(days.indexOf(parts.weekday) + days.length - 1) % days.length];
    const period = periods.find(({ day, start, end }) => (
      (day === parts.weekday && minute >= start && minute < end)
      || (day === yesterday && minute + minutesPerDay < end)
    ));
    return period ? { open: true, text: `Открыто до ${period.close}` } : { open: false, text: 'Закрыто' };
  };
}
