# VelorienVibe — complete redesign · V1.4 corrected review release

A complete original static, multi-page website for VelorienVibe, built with HTML, CSS and JavaScript. This is the fifth review build, not a published update to your live domain.

## Run in VS Code (Windows)

1. Extract the ZIP to a new folder. Do not overwrite your existing website yet.
2. Open the extracted **velorienvibe** folder in VS Code (File → Open Folder).
3. Open **index.html**, then choose **Open with Live Server** (or click Go Live).
4. The homepage loads at something like `http://127.0.0.1:5500/index.html`.
5. Test the navigation, resize the browser, and fill the project form using test data.

No Node.js, npm install, build command, API key, CDN or paid subscription is needed to run the site. The bundled assets and fonts load locally. An internet connection is needed only to open the external WhatsApp link or send a message via your mail provider.

Alternative local server (if Python is installed):
```bash
python -m http.server 8000
```
Open http://localhost:8000/ from the project root.

## Pages

- `index.html` — Home
- `services/index.html` — nine development service capabilities and 21 industry categories; search, filter, industry-specific benefits and preselected enquiry links
- `our-work/index.html` — honest portfolio-in-progress state (no fabricated clients or projects)
- `about/index.html` — agency mission and founder introduction
- `start-project/index.html` — five-step client enquiry
- `contact/index.html` — business email and WhatsApp
- `terms/index.html`, `privacy/index.html`, `refund-policy/index.html` — draft legal policies
- `404.html` — branded not-found page
- `demos.html`, `terms.html`, `privacy-policy.html`, `refund-policy.html` — legacy redirects so old URLs do not simply stop working

## Design decisions

- Midnight Champagne × Emerald Noir: deep navy, forest teal, champagne gold, ivory text and soft sage accents. Original Space Grotesk headings and Manrope body typography retained.
- Existing circular logo retained, with a smaller optimised version and PNG favicon.
- "Built for What’s Next." tagline; custom sculptural hero visual.
- Original generated industry illustrations are illustrative, not pictures of actual VelorienVibe clients or premises.
- Original responsive CSS, selective scroll reveals, a locally pre-rendered 360° gold-and-charcoal 3D ribbon with automatic looping and matching poster, plus the existing rotating mathematical Canvas study in the Motion & 3D card. The hero uses a 19-second, 24fps transparent video on compatible Chromium browsers, with animated WebP elsewhere and a matching still for reduced motion. There is no runtime WebGL dependency, CDN or build process.
- No fabricated testimonials, project metrics, founder photograph, qualifications or team member profiles.
- No public payment QR and no on-site payment processing. Payment is discussed after scope is agreed.
- Exact requested budget amounts included along with non-overlapping ranges, an empty optional choice and "Let’s discuss on a call." Budget and deadline preferences are not quotes or guarantees.

## V1.1 review fixes (retained)

- Recreated the hero ribbon as a real smooth 3D sculpture with one continuous revolution in approximately 19 seconds. The new model is an interpretation of the previous 2D artwork, not the identical image from every angle.
- Rebuilt the browser mockup with a solid, crisp perimeter and toolbar separator.
- Replaced the jewellery visual in the homepage E-commerce card with an original ecommerce storefront and mobile cart concept image.
- Enter moves through First name → Second name → Last name → Email → Contact. Enter on the last single-line field advances only after validation. Business fields follow their visible order, native select controls keep their usual keyboard behavior, and Enter in the description inserts a newline.
## V1.2 approved redesign (retained)

- Integrated the approved Midnight Champagne and Emerald Noir palette throughout the site. Navy and rich teal share each hero and major surface; gold anchors buttons and headline accents, and sage supports secondary links and active filters. The previous alternating ivory/dark bands are replaced with blended, coloured surfaces.
- Retained the V1.1 360° rotating ribbon, geometry, materials, local rendering, then-present Pause/Play control, performance safeguards and reduced-motion/static artwork fallback. The fallback now blends into the new colour field instead of appearing as a rectangular image.
- Ported the approved individual-letter interaction to explicitly selected marketing headings: Home hero, introduction and services/CTA headings; Services hero, industry catalogue and CTA; Our Work and About hero/CTA; Start Project and Contact hero only. Every glyph follows horizontally and vertically, then eases back.
- Desktop motion uses 110% and touch uses 75% of the tuned movement amount. The live page uses passive touch tracking: ordinary touch scrolling and pinch-to-zoom remain available. There is no global cursor replacement and no continuous letter motion.
- Typography stays unchanged: the original heading text remains in its original flow; a visual-only, accessible-hidden glyph overlay is created on interaction and removed on settling. Font sizes, line heights, letter spacing, line wrapping and heading copy are preserved. The animation is not used on paragraphs, buttons, form fields, footer navigation or policy text.
- Accessibility: follows the operating system's reduced-motion preference and keeps the real semantic text intact. Background/text/link/button contrasts were reviewed for the new palette.
- No content, prices, founder information, page routes, enquiry handling, legal terms, industry photos or ecommerce image were changed in this update.

## V1.3 hero refinement

- Reconstructed the gold-and-charcoal sculpture around the earlier reference silhouette, including the two raised crests, central crossover and wider rounded return loop. The reference is an original rendered image, not a 3D asset; the new true 3D mesh is an interpretation, and other viewing angles will naturally differ.
- Removed the visible Play/Pause control and its related styles and event handlers. The rigid object now automatically repeats a complete 360° Y-axis revolution (nominally about 19 seconds) while visible.
- Retained the previous navy/emerald/champagne palette, original static illustration, responsive layout, pointer letter motion and all other pages/functions. Rotation still respects the operating system's reduced-motion preference and suspends offscreen or in a hidden tab.
- As requested, there is no dedicated on-page pause control, which is an accessibility trade-off for an automatically looping animation. The reduced-motion setting remains supported.

## V1.4 corrections — 19 December 2026

- Reconstructed the wide V1.1 front-facing ribbon silhouette from the original artwork's paired edges and projected its original brushed-metal texture onto the front view. Other viewing angles necessarily use reconstructed depth and studio lighting; no original full 3D asset was available.
- Replaced the WebGL startup handoff with locally rendered, transparent, continuously looping media: 456 unique poses at 24fps for a 19-second 360° turn. No Play/Pause UI. The 720 × 480 desktop and 480 × 320 mobile videos use the identical first-frame still as the loading image. Animated WebP is the fallback for browsers without the preferred alpha-video path; no old sculpture flashes when the new animation starts. Reduced motion or no JavaScript keeps the matched still visible. The 3D ribbon is pre-rendered, not pointer-controlled; the heading letter interaction is unchanged.
- WebM loads only when near the viewport. Playback is suspended when the page is hidden or the ribbon leaves the viewing area. The separate mobile media uses a smaller image and smaller video payload. The original motion-study Canvas elsewhere is unchanged.
- Home's “Explore all industries” CTA uses the existing champagne gold and navigates directly to the Services industry catalog. Industry filter/hover/active/reset and expanded inquiry links use matching gold.
- Our Work uses the original 1440 × 960 image without the previous screen-blend wash or feathered mask. No fabricated portfolio content was introduced.
- New asset names and versioned stylesheet references avoid pairing a previous stylesheet with the updated homepage.
- Original V1.3 theme, typography, heading motion, navigation, form logic, page routes, domain files and contact details are unchanged.
- Optional regeneration source is included in design-source/. It is not loaded by the website or required for deployment.

### Update your live GitHub Pages site

First extract to a separate folder, use VS Code Live Server, and view the home animation, industry filtering, Our Work, mobile navigation and enquiry form. If satisfied, replace the repository's deployed contents with the contents **inside** the extracted velorienvibe folder, preserving CNAME and .nojekyll. Commit and push through your usual GitHub Pages workflow; confirm the deployment succeeds, then hard refresh the live website. This ZIP does not publish the live site automatically.

## Enquiry workflow

1. Name: at least one of first, second or last name; optional email. International phone country selector covers the 245 countries/territories supported by the bundled phone library. India is the default. Search by country, ISO code or calling code.
2. Business: optional company and existing website; required industry; conditional other-business field.
3. Project: required service type (including not sure / other), optional description.
4. Optional INR budget and required preferred timeline.
5. Editable review, required age/authority/privacy/contact acknowledgement and prepared-message choice.

The enquiry system checks phone **format and numbering-plan rules**, not ownership. It does not send SMS, perform OTP verification, save customer data in a server or automatically transmit enquiries. A secure OTP solution would require a backend/serverless integration, provider account, abuse prevention, SMS delivery and possibly costs. Do not add a simulated verification or expose credentials in the frontend.

Messages go to **+91 93981 59190** (WhatsApp) or **velorienvibe@gmail.com** (email). The visitor must press Send in the chosen app; a Copy enquiry fallback is provided. The website does not report delivery as successful. Changing details invalidates any prior prepared message. The email draft depends on the visitor having an email handler configured; on some devices the Copy enquiry fallback is useful.

Client information stays in the page until a link is opened, and is not stored by site JavaScript. WhatsApp/email providers may process the details. Do not request sensitive details in the form.

## Editing

- Page text and navigation: each HTML file is directly editable. Keep header/footer links consistent across pages.
- Theme, spacing, typography, responsive breakpoints: `css/styles.css`.
- Shared menu and reveals: `js/main.js`.
- Industry filters/open-on-link: `js/services.js`.
- Enquiry validation, country picker, review and handoff: `js/enquiry.js`.
- Canvas ribbon: `js/motion.js`. The hero sculpture is in `js/hero-rotation.js`.
- Selective letter interaction: `js/letter-motion.js`. Add or remove `data-letter-motion` on a marketing heading to opt in/out; its size is controlled only by the existing CSS. The script is loaded on the six marketing pages.
- `data/industries.json` is a content reference snapshot (not required by the static runtime). If adding an industry, update both the Services page cards and the enquiry select; use the same slug for deep links. 
- All original industry images are under `assets/images/industries/`. Source asset credits and licences are in ASSETS.md and the corresponding asset folders.

## Before publishing

- Review the design on your Asus laptop and Samsung Galaxy S23 FE using Chrome/Edge.
- Confirm your founder introduction, business scope, confirmed service capabilities, email/number, and budget bands.
- Confirm whether you own the original logo and have authority to use it on your website.
- Review the policy drafts with a qualified lawyer for your actual business operations and jurisdiction. They reflect the stated 50% advance/50% final-before-handover, UPI-only, cancellation/revision terms with reasonable exceptions and applicable rights. They are not a guarantee of legal compliance. No unconditional non-refund promise is made; this avoids misleading clients when an applicable right or undelivered work is involved.
- Make a written project agreement for each client, including scope, revision limits, timeline, third-party costs, ownership, support and refund terms.
- If you add analytics, tracking, cookies, backend data storage or OTP, revise the Privacy Policy accordingly and implement applicable requirements.
- The CNAME from the existing project is retained: www.velorienvibe.com. Canonical URLs and sitemap use that hostname. Confirm your GitHub Pages/custom-domain and DNS settings before publishing. Deploy the contents of **velorienvibe** as your site root; no build is needed. Do not accidentally deploy an extra enclosing directory.
- Test the actual live-hosted 404 routing, HTTPS, domain, social previews, browser email handler and WhatsApp handoff. Do not delete the original project or replace the live website until happy with this review build.

## Policy references for owner review

- India Digital Personal Data Protection Act 2023: https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf
- India Department of Consumer Affairs, Consumer Protection Act 2019 FAQ: https://consumeraffairs.nic.in/sites/default/files/file-uploads/latestnews/FAQ.pdf

These are background references only. A qualified professional should assess applicability and current effective provisions before public publication.

See QA.md for actual tests and remaining verification.
