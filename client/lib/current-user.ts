import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { buildClient } from "@/api/build-client";

export type CurrentUser = { id: string; email: string } | null;

export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  await connection();
  const client = buildClient({
    req: (await headers()) as unknown as Request,
  });
  const { data } = await client.get<{ currentUser: CurrentUser }>(
    "/api/users/currentuser",
  );
  return data.currentUser;
});
