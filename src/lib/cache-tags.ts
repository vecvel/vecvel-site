import { revalidateTag } from "next/cache";

/** Tags on the cached public data; admin writes expire them. */
export type CacheTag = "catalog" | "site-settings" | "pages";

/** Drop the cached copy right away, so the next visit reads the database. */
export function expireCache(...tags: CacheTag[]) {
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
}
