import { formatInTimeZone, type TimeZoneOptions } from "./formatInTimeZone";

export const toDateTime = (date?: string | null, options?: TimeZoneOptions) =>
	formatInTimeZone({ date, format: "DD/MM/YYYY HH:mm", ...options });
