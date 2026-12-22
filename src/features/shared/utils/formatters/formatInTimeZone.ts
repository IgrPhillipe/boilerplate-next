import dayjs from "@/lib/dayjs";

/** The zone dates are shown in, whatever the zone of the machine. */
export const DEFAULT_TIME_ZONE = "America/Sao_Paulo";

export type TimeZoneOptions = { timeZone?: string };

// A date, then optionally a time, then optionally its offset.
const ISO_8601 =
	/^(\d{4}-\d{2}-\d{2})(?:[T ]((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?)(Z|[+-](?:[01]\d|2[0-3])(?::?[0-5]\d)?)?)?$/;

// What a clock in the zone shows at that instant. `Intl` works it out from the
// instant alone; dayjs's `tz()` goes through the machine's zone, and is an hour
// off when the result falls in an hour that zone skips. The result is that
// clock's time as if it were UTC.
const wallClock = (instant: Date, timeZone: string): Date => {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	}).formatToParts(instant);
	const { year, month, day, hour, minute, second } = Object.fromEntries(
		parts.map(({ type, value }) => [type, value]),
	);

	// `Intl` writes year 202 as "202", and `Date` reads a year past 9999 only
	// with a sign and six digits.
	const fullYear =
		year.length > 4 ? `+${year.padStart(6, "0")}` : year.padStart(4, "0");

	return new Date(`${fullYear}-${month}-${day}T${hour}:${minute}:${second}Z`);
};

/**
 * Formats an ISO 8601 date. With an offset it is an instant, shown in
 * `timeZone`; without one (a date alone, or a local time) it is shown as
 * written, so a date never moves to the day before. Anything missing or
 * invalid shows as "-". `format` can't ask for the offset or the milliseconds.
 */
export const formatInTimeZone = ({
	date,
	format,
	timeZone = DEFAULT_TIME_ZONE,
}: TimeZoneOptions & { date?: string | null; format: string }): string => {
	const [, day, time, offset] = ISO_8601.exec(date ?? "") ?? [];

	// "2024-02-30" would roll over to March.
	if (!day || dayjs.utc(day).format("YYYY-MM-DD") !== day) return "-";

	if (!offset) return dayjs.utc(date).format(format);

	// `Date` only reads an offset written as "Z" or "+hh:mm".
	const fullOffset = offset.replace(
		/^([+-]\d{2}):?(\d{2})?$/,
		(_, hours: string, minutes = "00") => `${hours}:${minutes}`,
	);
	const instant = new Date(`${day}T${time}${fullOffset}`);

	return dayjs.utc(wallClock(instant, timeZone)).format(format);
};
