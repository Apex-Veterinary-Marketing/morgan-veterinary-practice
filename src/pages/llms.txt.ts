// Dynamic endpoint (not a static public/llms.txt) so it's generated from the
// same config singleton and content collections as the rest of the site,
// per Skeleton-Build-Spec.md §10 ("an llms.txt file at the site root,
// favoring structured Q&A-shaped content"). This is the structural half of
// that requirement — real per-client narrative copy (practice voice,
// differentiators) is still a content/authoring task at launch, not
// something this endpoint can generate; see Plan.md §8.
import type { APIRoute } from "astro";
import { getSiteInfo } from "../lib/data/site";
import { BLOG_BASE } from "../lib/data/blog";

const MORGAN_SERVICES: [string, string][] = [
  ["Wellness Exam", "/services/veterinary-wellness-examinations-in-cape-coral"],
  ["Vaccinations", "/services/dog-cat-vaccinations-in-cape-coral"],
  ["Heartworm Testing", "/services/pet-heartworm-testing-in-cape-coral"],
  ["Ultrasounds", "/services/veterinary-ultrasounds-in-cape-coral"],
  ["Dermatology", "/services/pet-allergy-testing-in-cape-coral"],
  ["Diagnostic Laboratory", "/services/pet-laboratory-diagnostics-in-cape-coral"],
  ["Emergency Vet Care", "/services/emergency-vet-care-in-cape-coral"],
  ["Dental Cleaning", "/services/dental-care/pet-dental-cleaning-in-cape-coral"],
  ["Teeth Extractions", "/services/dental-care/pet-teeth-extractions-in-cape-coral"],
  ["Dental Surgery", "/services/dental-care/pet-dental-surgery-in-cape-coral"],
  ["Spay & Neuter", "/services/surgery/spay-neuter-cape-coral"],
];

export const GET: APIRoute = async ({ site }) => {
  const base = site!;
  const url = (path: string) => new URL(path, base).href;

  const siteInfo = await getSiteInfo();

  const lines: string[] = [];
  lines.push(`# ${siteInfo.practiceName}`);
  lines.push("");
  // businessDescription describes a non-clinic business correctly; the
  // generic line assumes a veterinary practice. getSiteInfo() has already
  // removed a non-public street address.
  const summary = siteInfo.businessDescription || `Veterinary practice${siteInfo.cityState ? ` in ${siteInfo.cityState}` : ""}.`;
  const location = siteInfo.address || siteInfo.addressLine2;
  lines.push(`> ${summary}${location ? ` ${location}` : ""}${siteInfo.phoneNumber ? ` · ${siteInfo.phoneNumber}` : ""}`);
  lines.push("");

  lines.push("## Pages");
  lines.push(`- [Home](${url("/")})`);
  lines.push(`- [About Us](${url("/about-us")})`);
  lines.push(`- [Meet Our Team](${url("/meet-the-team")})`);
  lines.push(`- [Photo Gallery](${url("/gallery")})`);
  lines.push(`- [All Services](${url("/veterinary-services-in-cape-coral")})`);
  lines.push(`- [Contact Us / Book Appointment](${url("/contact-us")})`);
  lines.push(`- [Blog](${url(BLOG_BASE)})`);
  lines.push("");

  // Morgan: the service pages are static pages (as on live), not a services collection.
  lines.push("## Services");
  for (const [name, path] of MORGAN_SERVICES) lines.push(`- [${name}](${url(path)})`);
  lines.push("");

  const body = lines.join("\n").trimEnd() + "\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
