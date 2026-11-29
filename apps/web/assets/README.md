# Assets

Files read at build time, not served to visitors.

- `Archivo-ExtraCondensedBlack.ttf`, `Archivo-Regular.ttf`: static instances of [Archivo](https://fonts.google.com/specimen/Archivo) (SIL Open Font License 1.1), used by `src/app/opengraph-image.tsx` to draw the link-preview image. The image generator can't read the variable `.woff2` files the site itself uses.
