import "server-only";
import { db } from "./db";

/** An active staff member with this id, or null. Used before assigning anything to someone. */
export async function findActiveStaff(userId: string) {
  return db.user.findFirst({ where: { id: userId, role: "STAFF", active: true }, select: { id: true } });
}
