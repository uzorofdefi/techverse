import "server-only";
import { getDatabase } from "@netlify/database";

export function getDB() {
  return getDatabase();
}