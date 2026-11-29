import { getCollection } from "astro:content";
import { SOCIAL_LABELS } from "../icons/social";

export async function getAllSocialLinks() {
  return (await getCollection("socialLinks")).sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}

/** Links shown in the header (entries with a headerOrder), in that order, with a label. */
export async function getHeaderSocialLinks() {
  return (await getCollection("socialLinks"))
    .filter((s) => s.data.headerOrder !== undefined)
    .sort((a, b) => a.data.headerOrder! - b.data.headerOrder!)
    .map((s) => ({ ...s, label: SOCIAL_LABELS[s.data.icon] }));
}
