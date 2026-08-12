export default function getISTDateTimeFromUTC(utcDate: Date) {
    const date = new Date(utcDate);

    const formatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });

    const parts = formatter.formatToParts(date);

    const map: Record<string, string> = {};

    parts.forEach((p) => {
        if (p.type !== "literal") map[p.type] = p.value;
    });

    return {
        date: `${map.day} ${map.month} ${map.year}`,
        time: `${map.hour}:${map.minute} ${map.dayPeriod}`,
        dateTime: formatter.format(date),
    };
}
