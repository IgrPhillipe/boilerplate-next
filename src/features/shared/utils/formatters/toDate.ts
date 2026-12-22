import { formatInTimeZone, type TimeZoneOptions } from "./formatInTimeZone";

export const toDate = (date?: string | null, options?: TimeZoneOptions) =>
	formatInTimeZone({ date, format: "DD/MM/YYYY", ...options });
