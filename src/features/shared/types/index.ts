/** Standard envelope returned by API endpoints. */
export interface ApiResponse<T> {
	data: T;
	message: string;
	success: boolean;
}

/** Paginated list wrapper, composable with ApiResponse<PaginatedData<T>>. */
export interface PaginatedData<T> {
	items: T[];
	total: number;
	page: number;
	pageSize: number;
}
