// Site-wide config — NOT a content collection. Webflow models this as two
// CMS collections (Practice Information, Practice Social Links) but both
// are effectively singletons, not repeatable content. See
// Skeleton-Build-Spec.md §4.2. Per-client values get filled in here (or in
// a sibling .json this module imports) during client intake.
//
// NOTE (2026-09-08): direct social-profile links used to live here as a
// plain array (`socialLinks`). They're now their own real content
// collection (src/content/social-links/, accessed via
// getAllSocialLinks()) so each platform's icon renders from the inline-SVG
// library in src/lib/icons/social.ts instead of a name string — see
// content.config.ts. googleReviewsLink/facebookReviewsLink/yelpReviewLink
// below are a different thing (review-platform CTA links used by
// ReputationWidget), unaffected by that move.

export interface SiteInfo {
  practiceName: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+18635914728" — dialed, never displayed
  email?: string;
  address?: string; // street line — see showStreetAddress
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Publish the street address? Defaults to true, or to FALSE when mobileVet
  // is true (a mobile/home-based business usually works from a private home).
  // When false, getSiteInfo() drops address, addressLink and mapEmbedLink, so
  // no component, page or schema node can leak it; city/ZIP stay.
  // Confirm with the client at intake — never publish a home address by default.
  showStreetAddress?: boolean;
  mobileVet?: boolean;
  serviceAreaOfCoverage?: string; // comma-separated cities; becomes schema areaServed
  // Primary booking action — every "book" CTA (header button, service pages'
  // closing block, CTA bands) reads these instead of hard-coding a route.
  bookingUrl?: string;
  bookingLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours above is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML — formatted hours table, not a plain string
  afterHours?: string; // rich text/HTML
  mapEmbedLink?: string;
  googleReviewsLink?: string;
  facebookReviewsLink?: string;
  yelpReviewLink?: string;
  googleRating?: number; // static fallback shown until googleWidgetId is configured
  googleReviewCount?: number;
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char practice blurb, Footer's About Us column
  cityState?: string; // "[CITY, ST]" display string
  googleWidgetId?: string;
  // UserWay accessibility-widget account id. Optional override only — leave
  // unset to use the agency's own company-wide account (E6izlREqK3, baked
  // into AccessibilityWidget.astro as the default); set this only if a
  // specific client needs their own separate UserWay account.
  userwayAccountId?: string;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else. MUST be the real production domain (no trailing
  // slash) before launch, or canonical/sitemap URLs will point at the
  // placeholder below.
  // Schema.org @type for the site-wide Business node (see Skeleton-Build-Spec.md
  // §9/§14 item 8). Set it from intake — defaults to "VeterinaryCare", but a
  // non-clinic client (trainer, groomer, boarding) is NOT VeterinaryCare:
  // use e.g. ["LocalBusiness", "ProfessionalService"]. A mobile business
  // also sets mobileVet + serviceAreaOfCoverage (→ areaServed).
  businessSchemaType?: string | string[];
  // Google Tag Manager container id (e.g. "GTM-XXXXXXX"). BaseLayout loads it when set.
  gtmId?: string;
  // Thin promo bar above the header (Webflow "info side bar"). Omit to hide it.
  announcement?: { text: string; linkText?: string; href?: string };
  // Header "Pet portal" button and For Pet Owners menu item (Webflow navbar).
  petPortalUrl?: string;
  // "Order Food and Meds" nav item — the practice's online pharmacy.
  pharmacyUrl?: string;
}

// Morgan Veterinary Practice (Cape Coral FL) — from the live Webflow site (site
// 62335b18297eba2157844609), 2026-11-29. No Practice Information CMS collection: everything is
// static markup. The site shows (239) 471-0501 and every call link dials that same number
// (+12394710501) — no separate tracking number on live. No email shown on live.
// googleWidgetId / googleReviewsLink: the live floating pill's own values (Morgan's listing).
// Live leftovers NOT used here: the reputation popup's Google/Facebook/Yelp links and the hidden
// map embed belong to LifeCare Pet Hospital (template copy) — reported to the PM.
export const siteInfo: SiteInfo = {
  practiceName: "Morgan Veterinary Practice",
  phoneNumber: "(239) 471-0501",
  callTrackingNumber: "+12394710501",
  address: "1225 NE 8th St",
  addressLine2: "Cape Coral, FL 33909",
  addressLocality: "Cape Coral",
  addressRegion: "FL",
  postalCode: "33909",
  showStreetAddress: true,
  businessSchemaType: "VeterinaryCare",
  bookingUrl: "/contact-us",
  bookingLabel: "Book Appointment",
  businessDescription:
    "Morgan Veterinary Practice is a full-service, owner-operated animal hospital in Cape Coral, Florida, led by Dr. Katie Morgan.",
  openingHoursSpecification: [
    { dayOfWeek: ["Monday", "Tuesday", "Thursday", "Friday"], opens: "07:30", closes: "18:00" },
    { dayOfWeek: ["Saturday"], opens: "07:30", closes: "16:00" },
  ],
  hours:
    "<p>Sunday: Closed<br>Monday - Tuesday: 7:30am-6pm<br>Wednesday: Closed<br>Thursday - Friday : 7:30-6pm<br>Saturday: 7:30-4pm</p>",
  googleReviewsLink:
    "https://www.google.com/search?q=morgan+veterinary+practice&rlz=1C1ALOY_esDO1085DO1085&oq=Morgan+Veterinary+Practice&gs_lcrp=EgZjaHJvbWUqBwgAEAAYgAQyBwgAEAAYgAQyBwgBEAAYgAQyBwgCEAAYgAQyBwgDEAAYgAQyCAgEEAAYFhgeMggIBRAAGBYYHjIGCAYQRRg8MgYIBxBFGDzSAQc3MjFqMGo3qAIAsAIA&sourceid=chrome&ie=UTF-8#lrd=0x88db46aabb1de683:0xa79784ecf2b23ef7,3,,,,",
  googleRating: 4.8,
  googleWidgetId: "ChIJg-Ydu6pG24gR9z6y8uyEl6c",
  cityState: "Cape Coral, FL",
  url: "https://www.morganveterinarypractice.com",
  logoColor: "/images/pages/header/morgan-logo.svg",
  gtmId: "GTM-5PL2QM2",
};
