import dayjs from "@/lib/dayjs";

/** The zone dates are shown in, whatever the zone of the machine. */
export const DEFAULT_TIME_ZONE = "America/Sao_Paulo";

export type TimeZoneOptions = { timeZone?: string };

// A date, then optionally a time, then optionally its offset.
const ISO_8601 =
	/^(\d{4}-\d{2}-\d{2})(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(Z|[+-]\d{2}(?::?\d{2})?)?)?$/;

/**
 * Formats an ISO 8601 date. With an offset it is an instant, shown in
 * `timeZone`; without one it is shown as written, so a date never moves to the
 * day before. Anything missing or invalid shows as "-".
 */
export const formatInTimeZone = ({
	date,
	format,
	timeZone = DEFAULT_TIME_ZONE,
}: TimeZoneOptions & { date?: string | null; format: string }): string => {
	const [text, day, offset] = ISO_8601.exec(date ?? "") ?? [];

	// "2024-02-30" would roll over to March.
	if (!text || !day || dayjs.utc(day).format("YYYY-MM-DD") !== day) return "-";
	if (!offset) return dayjs.utc(text).format(format);

	// `Date` only reads an offset written as "Z" or "+hh:mm".
	const instant = dayjs(
		text.replace(/([+-]\d{2}):?(\d{2})?$/, (_, h, m = "00") => `${h}:${m}`),
	);

	return instant.isValid() ? instant.tz(timeZone).format(format) : "-";
};
