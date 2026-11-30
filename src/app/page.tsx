import { redirect } from "next/navigation";
import { getCurrentUser, homePathFor } from "@/server/auth";

export default async function Index() {
  const user = await getCurrentUser();
  redirect(user ? homePathFor(user) : "/login");
}
