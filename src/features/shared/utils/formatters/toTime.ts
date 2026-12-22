import { formatInTimeZone, type TimeZoneOptions } from "./formatInTimeZone";

export const toTime = (date?: string | null, options?: TimeZoneOptions) =>
	formatInTimeZone({ date, format: "HH:mm", ...options });
