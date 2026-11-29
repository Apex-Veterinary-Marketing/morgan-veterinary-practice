import { getCollection, getEntry } from "astro:content";

export async function getAllServices() {
  return getCollection("services");
}
export async function getServiceBySlug(slug: string) {
  return getEntry("services", slug);
}
export async function getFeaturedServices() {
  const all = await getAllServices();
  return all.filter((s) => s.data.featured);
}
export async function getServicesByCategory(categorySlug: string) {
  const all = await getAllServices();
  return all.filter((s) => s.data.serviceCategory.some((ref) => ref.id === categorySlug));
}

type ServiceEntry = Awaited<ReturnType<typeof getAllServices>>[number];

/** Menu/footer label: the CMS "custom name" when set, else the service name (Webflow's rule). */
export function serviceLabel(service: ServiceEntry) {
  return service.data.customName || service.data.name;
}

/** A category's services in Webflow CMS order (`order`), as the Webflow menus and footer list them. */
export async function getServicesByCategorySorted(categorySlug: string) {
  return (await getServicesByCategory(categorySlug)).sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}

/** Homepage cards: featured services in CMS order, first three (the Webflow list's limit). */
export async function getHomeFeaturedServices() {
  return (await getFeaturedServices()).sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0)).slice(0, 3);
}

// Category submenus in the Services dropdown, in the order the Webflow navbar has them.
// `allServicesHref` adds an "All Services" link at the end of that submenu.
const NAV_CATEGORIES: { slug: string; allServicesHref?: string }[] = [{ slug: "dental-care" }, { slug: "surgery" }];
// Footer columns after "Services" (the general category), in the Webflow footer's order.
const FOOTER_CATEGORIES = ["dental-care", "surgery"];

async function categoriesWithServices(slugs: { slug: string; allServicesHref?: string }[]) {
  const out = [];
  for (const { slug, allServicesHref } of slugs) {
    const category = await getEntry("serviceCategories", slug);
    if (!category) continue;
    const services = await getServicesByCategorySorted(slug);
    if (services.length) out.push({ slug, name: category.data.name, allServicesHref, services });
  }
  return out;
}
export const getNavCategories = () => categoriesWithServices(NAV_CATEGORIES);
export const getFooterCategories = () => categoriesWithServices(FOOTER_CATEGORIES.map((slug) => ({ slug })));
