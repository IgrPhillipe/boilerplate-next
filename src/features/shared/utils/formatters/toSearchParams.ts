type SearchParamValue = string | number | boolean;

export const toSearchParams = (
	obj: Record<string, SearchParamValue | SearchParamValue[] | null | undefined>,
): URLSearchParams => {
	const searchParams = new URLSearchParams();

	Object.entries(obj).forEach(([key, value]) => {
		if (value === undefined || value === null) return;

		if (Array.isArray(value)) {
			value.forEach((v) => {
				searchParams.append(key, String(v));
			});
		} else {
			searchParams.set(key, String(value));
		}
	});

	return searchParams;
};
