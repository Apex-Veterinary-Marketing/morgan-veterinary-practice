import { getCollection } from "astro:content";

/** Testimonials in file-name order (01-…, 02-…), the order the Webflow slider shows them. */
export async function getAllTestimonials() {
  return (await getCollection("testimonials")).sort((a, b) => a.id.localeCompare(b.id));
}
