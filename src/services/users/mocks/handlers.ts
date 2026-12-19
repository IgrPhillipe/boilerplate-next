import { HttpResponse, http } from "msw";

import { UsersEndpoints as e } from "@/services/users/endpoints";

import { makeUser, makeUserList } from "./factories";

const url = (path: string) => `/api/${path}`;

export const userHandlers = [
	http.get(url(e.list), () => HttpResponse.json(makeUserList())),
	http.get(url(e.detail(":id")), ({ params }) =>
		HttpResponse.json(makeUser({ id: params.id as string })),
	),
	http.post(url(e.create), () => HttpResponse.json(makeUser())),
	http.patch(url(e.update(":id")), ({ params }) =>
		HttpResponse.json(makeUser({ id: params.id as string })),
	),
	http.delete(
		url(e.delete(":id")),
		() => new HttpResponse(null, { status: 204 }),
	),
];
