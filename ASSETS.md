# Asset notes

The images are local, optimised WebP assets (JPEG for social preview, PNG for the favicon).

- Brand: the original user-supplied VelorienVibe logo from the existing project, resized for the header/founder section and favicon.
- Hero: generated using the built-in OpenAI ImageGen tool for this project. Original prompt: a sculptural abstract V / infinity ribbon combining brushed champagne-gold exterior with dark graphite inner facets, high-end studio lighting, dark near-black background, no text/logo/watermark.
- Industry images: generated using the built-in OpenAI ImageGen tool as two precisely aligned editorial photo contact sheets and cropped into 20 separate industry cards. The prompts described each individual scene: gym, cafe, caterer buffet, event decorator/floral stage, convention hall, residential interior, real estate apartments, hotel resort, clinic, college, classroom, salon, wedding photographer, retail shop, fashion boutique, jewellery, manufacturing, construction, professional office, and startup studio. The photos are illustrative and are not photographs of verified businesses or completed client work.
- The Other businesses category uses the abstract brand artwork because it represents no specifically identified business type.
- Space Grotesk and Manrope fonts: original Open Font License notices included in assets/fonts. They are self-hosted WOFF conversions of the provided open-source fonts.
- libphonenumber-js 1.13.19: the max metadata browser bundle is included locally with MIT and Apache licence texts (assets/vendor). This supports international phone format and numbering-plan validation.
- The Canvas ribbon, CSS interface mockup, layout, typography rules and interactive JavaScript are original code for this project.
- The provided GitHub landing-page skill was consulted only for general UX, accessibility, motion, conversion and quality principles. Its design implementation and strict visual rules were not copied.

No stock website images were copied from other businesses' websites.


## V1.1 additions

- New ecommerce concept: assets/images/ecommerce.webp (1200 × 751) created using the built-in ImageGen tool. Prompt: premium photorealistic editorial product mockup of a generic fictional storefront on a laptop and matching cart on a phone, clean product listing grid of minimalist homeware and technology accessories, dark graphite studio surface, warm champagne-metal edges and rim lighting. No copied store, recognizable brand or client claim.
- Hero 3D sculpture: original parametric closed ribbon geometry and generated studio light environment in js/hero-rotation.js. Three.js 0.187.0 locally bundled in assets/vendor/three/ with its MIT licence, no external textures or models. The previous image remains the fallback.


## V1.4 hero media

- Original V1.1 artwork retained exactly at assets/images/hero.webp and used as the front-view texture reference and sharp Our Work image.
- New reconstructed ribbon: original paired-edge mesh, virtual strip lighting, projected front reference, champagne/charcoal surfaces and 456 rendered poses. Its reconstructed side/rear views are not the original photograph.
- assets/images/ribbon/ contains matched still, desktop/mobile VP9 WebM with alpha, and desktop/mobile animated WebP fallback; both moving variants complete one full turn in 19 seconds at a nominal 24fps. Generated offline, no external models/assets or runtime WebGL.
- Removed the unused V1.3 WebGL script and bundled Three.js runtime; its previous usage above is historical. Optional model and renderer source in design-source/.
