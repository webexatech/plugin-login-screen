# Changelog

## 0.1.0

First release, built for NocoBase 2.2.x.

- Six templates: Split Hero, Glass Card, Brand Panel, Minimal Centered, Showcase Carousel and Corporate Portal.
- Restyles the sign-in, sign-up, forgot-password and reset-password pages in the v1 and v2 clients. Only the page layout is replaced; plugin-auth's forms and sign-in logic are untouched.
- Settings page with a template gallery, a details view (desktop, tablet and phone previews, required and optional fields) and a customise screen with a live preview, Save draft and Apply.
- Values remembered per template; one published design at a time; on/off switch that restores the standard page.
- Images stored in the database, resized in the browser and served from a public, cacheable URL; checked by their bytes, deduplicated, and cleaned up when unused.
- Primary colour and light or dark mode applied to the sign-in form.
- Alt text for images, contrast warnings, and an accessible carousel that can be paused and respects reduced motion.
- Admin-only custom CSS, scoped to the sign-in pages.
- Template registry so other plugins can add templates.
- English and Simplified Chinese.
