# Login screen designer for NocoBase

Give your NocoBase sign-in page a proper design. Pick one of six ready-made templates, fill in your logo, copy, images and colours, watch it change in a live preview, and apply it. It restyles the sign-in, sign-up, forgot-password and reset-password pages in both the v1 and v2 clients, and it **never touches sign-in logic**: passwords, SMS, SSO buttons, 2FA and redirects keep working exactly as before.

![Split Hero template](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/splitHero.jpg)

## Templates

| | |
| --- | --- |
| ![Split Hero](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/splitHero.jpg) **Split Hero.** A large image with an optional quote on one side, the form on the other. | ![Glass Card](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/glassCard.jpg) **Glass Card.** A frosted card over a full-screen photo or colour gradient. |
| ![Brand Panel](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/brandPanel.jpg) **Brand Panel.** A brand-colour panel with headline, selling points and a testimonial. | ![Minimal Centered](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/minimal.jpg) **Minimal Centered.** A clean card on a calm background with an optional pattern. |
| ![Showcase Carousel](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/showcase.jpg) **Showcase Carousel.** Rotating slides beside the form, for product tours and news. | ![Corporate Portal](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/portal.jpg) **Corporate Portal.** Header bar, notice banner, introduction and a full footer. |

Every template is responsive. On a phone the image or panel becomes a header and the form goes full width:

<p>
  <img src="https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/glassCard-mobile.jpg" alt="Glass Card on a phone" width="240" />
  <img src="https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/brandPanel-mobile.jpg" alt="Brand Panel on a phone" width="240" />
  <img src="https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/portal-mobile.jpg" alt="Corporate Portal on a phone" width="240" />
</p>

## Features

- **Six templates** in the first release, each with its own fields: logo, headline, sub-heading, images, colours, selling points, slides, header links, notice banner, footer text and links, and more.
- **Template gallery.** Every template is shown as a real, scaled-down render. Open one to see it at desktop, tablet and phone size, what it is best for, and which fields are required and optional.
- **Live preview while you edit**, at desktop, tablet and phone widths. Save a draft, or apply it to make it live.
- **Values are remembered per template**, so you can try another template without losing what you typed.
- **Images stored in the database**, not in file storage. They are resized in the browser (WebP when supported), served from a public, cacheable URL, and work even when your file storage is private. Unused images are cleaned up automatically.
- **Theme per page.** Primary colour and light or dark mode apply to the sign-in form too.
- **Accessibility built in.** Alt text for every image, contrast warnings when text and background colours are hard to read, semantic page structure, and a carousel that can be paused and respects reduced motion.
- **Custom CSS** for admins, applied only on the sign-in pages.
- **Safe fallback.** Turn the plugin off, or if its settings cannot be loaded, and the standard NocoBase page comes back.
- **Extensible.** Other plugins can register their own templates.
- English and Simplified Chinese.

## Screenshots

**Gallery** (*Settings → Login screen*)

![Template gallery](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/settings-gallery.jpg)

**Template details**

![Template details](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/settings-detail.jpg)

**Customise with live preview**

![Customise screen](https://raw.githubusercontent.com/webexatech/plugin-login-screen/main/docs/screenshots/settings-customise.jpg)

## Requirements

- NocoBase 2.x (built and tested on 2.2), with the built-in **Authentication** plugin enabled.

## Install

```bash
yarn pm add @webexatech/plugin-login-screen
yarn pm enable @webexatech/plugin-login-screen
```

Or upload the release `.tgz` under *Plugin manager → Add new*. Restart the app after adding a plugin with Docker.

## Set up

1. Go to *Settings → Login screen*.
2. Click a template to see its details, then **Use this template**.
3. Fill in the fields. Leave the logo empty to use the one from *System settings*, and the headline empty to use the app title.
4. Click **Apply**. The design is live straight away. Open the sign-in page in a private window to see it as visitors do.

Use the switch at the top of the page to go back to the standard page at any time. Your designs are kept.

Who can change the design is controlled by the ACL snippet `pm.login-screen` (set under each role in *Users & Permissions*, with the other plugin settings permissions).

## Custom CSS

Under **Advanced** on the customise screen. It applies only on the sign-in, sign-up and password pages, to every template. Stable class names to target:

| Selector | Element |
| --- | --- |
| `.nb-login-screen` | The page root |
| `.nb-login-<template>` | The page root of one template, e.g. `.nb-login-splitHero` |
| `.nb-login-screen__panel` | The image or brand panel |
| `.nb-login-screen__heading` | Headline and sub-heading |
| `.nb-login-screen__logo` | The logo |
| `.nb-login-screen__form` | The area holding the sign-in form |
| `.nb-login-screen__footer` | The footer |
| `.nb-login-screen__language` | The language switcher |

## Adding templates

A template is a definition plus a React component. Fields drive the settings form, the gallery details and validation, so a new template needs no settings code. Register it from another plugin's client (v1 and v2 each have their own registry):

```tsx
import type { LoginTemplate } from '@webexatech/plugin-login-screen/client-v2';
import { loginScreenKit } from '@webexatech/plugin-login-screen/client-v2';

const { Screen, LanguageCorner, Logo, Heading, FormArea, Footer } = loginScreenKit;

const myTemplate: LoginTemplate = {
  key: 'myTemplate',
  title: 'My template',
  description: 'What it looks like.',
  bestFor: 'Who should use it',
  fields: [{ name: 'headline', type: 'text', label: 'Headline', group: 'content' }],
  defaults: { headline: 'Welcome' },
  Component: ({ values, slots }) => (
    <Screen template="myTemplate">
      <LanguageCorner values={values} slots={slots} />
      <Logo values={values} />
      <Heading values={values} />
      <FormArea>{slots.form}</FormArea>
      <Footer values={values} slots={slots} />
    </Screen>
  ),
};

// in load():
this.app.pm.get('@webexatech/plugin-login-screen').templates.register(myTemplate.key, myTemplate);
```

Templates only arrange the slots they are given (`form`, `languageSwitcher`, `poweredBy`); they never implement sign-in. They also receive `page` (`signin`, `signup`, `forgot-password`, `reset-password`), so sign-in-only copy can stay off the other pages.

## How it works and security

- plugin-auth registers the `auth` layout route and its child pages. This plugin replaces **only the layout**; the child pages (the forms) are plugin-auth's own, rendered inside it. If plugin-auth loads later, the override is applied again.
- Settings are one row in `loginScreenConfig`: whether it is on, the active template, the values for each template, and the custom CSS.
- Resource `loginScreen`:
  - `get` (public) returns only the active template and its values.
  - `image` (public) serves an image with an `ETag`, `Cache-Control: public, max-age=31536000, immutable`, `X-Content-Type-Options: nosniff` and a locked-down `Content-Security-Policy`. An image's URL contains its hash, so changing it changes the URL.
  - `getConfig`, `put` and `uploadImage` need the `pm.login-screen` snippet.
- Uploads are checked by their actual bytes (WebP, PNG, JPEG or SVG only), at most 600 KB. SVGs with scripts, event handlers, `javascript:` links or embedded HTML are rejected. Identical images are stored once.
- Admin-entered text is rendered as text, never as HTML. Links accept only `http(s)`, `mailto:`, `tel:`, a path in the app or a `#` anchor.
- Custom CSS containing `</style` is rejected.
- Both tables are included in NocoBase backups.

## Notes and limits

- Copy entered in the templates is not translated per language yet.
- The logo from *System settings* is used only if visitors can read it. If it sits in private file storage, upload a logo in the template instead.
- Images are limited to 600 KB each after resizing; the carousel takes up to five slides.

## License

Apache-2.0 © Webexa Technologies LLP
