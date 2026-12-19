# Review release — quality checks

## Verified in this workspace

- Headless Chromium browser automation: 10 main pages at 1440, 768, 390 and 320 pixels (40 page/viewport combinations).
- No document-level horizontal overflow at those widths, no missing loaded image assets, and one main heading per page.
- No unexpected browser page exceptions or HTTP error responses in the successful local browser run.
- Mobile hamburger opens; Escape closes it. 
- Services: all 21 industries, search, category filtering, empty state/reset, expanded benefits, deep-link selection into the form.
- Form: required name with only a second or last name entered; blank email permitted and invalid email rejected; required contact, invalid-number rejection; India and UK numbering-plan validation; 245 countries/territories; searchable modal; Other field revealed and required; industry and service preselection; budget/timeline; review/edit; required acknowledgement; prepared WhatsApp and email recipient/message URLs; invalidation of prepared links after consent changes.
- Animated Canvas study visibly rendered when enabled, with reduced-motion/static fallback.
- Automated axe-core WCAG 2.0/2.1 A/AA checks on the 10 page entry states, plus country picker and completed review/send state: zero detected violations in those tested states after corrections. Automated checks cannot establish full accessibility compliance.
- Visual inspection of desktop homepage and other page entry screens, 390px mobile home and form, 320px country dialog and expanded industry card, review/send layout and active Canvas example.
- Static internal link, fragment, asset, and duplicate-ID validation; archive integrity check.
- All external service handoffs checked by inspecting their generated URLs. No actual enquiry was sent.

## Remaining owner verification before launch

- Real handset testing, Windows Chrome/Edge and other browsers (Safari/Firefox were not tested here).
- Live Lighthouse scores, real-world performance, hosting configuration/DNS/SSL, live 404 behavior, mail application and WhatsApp delivery.
- Founder biography, service scope, exact price bands and approval of legal policy drafts. 
- Actual OTP and server-side data collection are intentionally not implemented in this review release. Phone format checking does not prove ownership.
- Accessibility checks are automated and not a substitute for a full manual audit, including real assistive technology testing.


## V1.1 regression checks (18 December 2026)

- Locally rendered WebGL hero appeared in Chromium with a changing orientation over time. Pause and Play controls were exercised. Original image hidden while the live sculpture renders to avoid a double image. Original fallback preserved for reduced-motion or unavailable WebGL.
- Desktop visual review of the cleaner browser perimeter and online-shop image.
- At 1440px, 390px and 320px, verified keyboard Enter routing across the four name/email fields to phone; invalid phone did not advance; valid phone advanced; company focused industry; visible Other field focused optional website; Enter in textarea preserved newlines; complete review and prepared WhatsApp link worked. No actual message sent.
- All main-page entry widths were checked for no horizontal overflow at the above screen sizes.
- The independent theme/motion HTML prototype was tested with all four palettes and three motion controls at those three viewport widths. Theme/motion were pending in V1.1; see V1.2 checks below for the approved implementation.
- WebGL was verified using the workspace desktop Chromium test browser. Physical Samsung/Windows GPU smoothness and exact 360° appearance remain for user review; no Lighthouse score claimed.


## V1.2 regression and visual checks (18 December 2026)

- Compared the V1.1 and V1.2 main-heading, section-heading and form-legend computed font sizes, line heights, letter spacing and laid-out heights across all 10 main pages at 1440, 768, 390 and 320 px (40 page/viewport combinations). All matched. No document-level horizontal overflow or page exceptions; no broken loaded images.
- Desktop magnetic letter tracking exercised on each of the six marketing page hero headings and selected Home section/CTA headings: individual two-axis glyph translations, preserved heading boxes and smooth return to the original text. Policy pages remain static.
- Simulated touch at 390 and 320 px confirmed independent glyph tracking, normal vertical page scrolling, overlay release/return and mobile navigation. Reduced-motion preference suppressed the letter interaction.
- Locally rendered WebGL ribbon verified to display and change orientation over time. Pause rendered a stable canvas; Play resumed it. Reduced-motion preference restored the static artwork, which blends with the new background. Tested with the workspace's software-rendered Chromium / SwiftShader, not the user's physical GPU.
- Reviewed desktop and mobile home entry screens, Services, About, enquiry entry/review, expanded gym card, active letter animation and static fallback. Previous crisp mockup and ecommerce image retained.
- Services filter/search and expanded industry preselection worked. Exercised the complete five-step mobile enquiry flow, country selector (at least 240 options), invalid phone rejection, Enter navigation, Other business field, textarea newline, timeline, acknowledgement and generated WhatsApp/email recipient URLs. No actual message was sent.
- Automated axe-core WCAG 2.0/2.1 A/AA checks found zero violations on the 10 page entry states and country selector, using the reduced-motion setting. This is not full accessibility certification.
- Physical Windows desktop and Samsung handset performance, touch feel, and live hosting/third-party handoffs remain for owner testing. SMS OTP remains unimplemented; phone formatting is validated as before.


## V1.3 hero-only review checks

- Rebuilt the hero shape using the original front-view artwork as the reference, with a traced centerline, smooth closed ribbon mesh, two raised shoulders, central gold sweep and rounded lower curve. Examined front and multiple oblique/side angles while refining the model. A still picture cannot specify exact backside geometry; this is an original 3D reconstruction, not a mathematically identical original model.
- Actual software-WebGL Chromium tests at 1440px desktop and 390px mobile-sized viewport: three successive canvas captures differed, the visible play/pause control was absent, no document-level overflow or JS exceptions occurred, and enabling reduced motion restored the original fallback artwork.
- No other page markup, form JavaScript, assets, or individual-letter motion logic changed from the V1.2 review build. CSS changes were limited to removing the obsolete hero control styles.
- Real-device GPU performance and the client's visual approval of the reconstructed shape remain to be checked.


## V1.4 verification (19 December 2026)

- Compared source versions V1.1 and V1.3 and inspected the user's two screen recordings. Verified that V1.1's luxury reference frame was the original still artwork, not an available complete 3D model.
- Reconstructed front/side geometry, reviewed six orientation previews and rendered 456 frames. All frame alpha bounds fit inside the fixed 720 × 480 crop, with safe margin. The matched first-frame still and first animated pose use the same model, texture reference and camera. Both resolutions' VP9 clips have 19.000s duration and alpha; WebP animations contain 456 frames and loop infinitely. No duplicate frame at the wrap point.
- The original artwork is byte-for-byte identical to V1.1. The Our Work screen blend and mask were removed. The gold selectors target the industry CTA, category buttons and expanded industry links. Home's Explore all industries link resolves to the correct section.
- All 14 HTML files and 369 local resource/fragment references passed static validation, including assets, CSS font paths and duplicate-ID checks. All images verified. All first-party JavaScript files passed Node syntax checks. All 21 industry cards remain present. The form, services filter, and heading letter-motion JavaScript match V1.3 byte for byte.
- Mock browser-API tests passed for desktop/mobile asset selection, reduced motion, viewport/visibility suspension, resume, non-Chromium animated-WebP fallback, rejection of autoplay, and video/image errors. These are code-logic tests, not a substitute for a real browser session.
- Verified optional source regenerates identical RGBA pixels for frame zero. No real enquiry sent. No site deployment or live configuration changes made.
- Limitations: this workspace's local Chromium executable was unavailable and its remote browser could not access the local preview. No new end-to-end browser, Lighthouse, or physical phone tests were completed. Review the new animation and poster transition in Windows Edge/Chrome and Samsung S23 FE before replacing the live files. Prior V1.3 browser checks above refer to that earlier release, not a fresh V1.4 browser run. As before, the original reference is a 2D image: reconstructed angles cannot be identical to a nonexistent original 3D asset.
