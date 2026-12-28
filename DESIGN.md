# Design

Simple and intuitive. The product is the interesting part of every page; the interface stays out of
its way.

## Foundations

- **Colour:** black, white and neutral greys, in light and dark. Blue (`--ring`, `--sent`) means
  focus or a message someone sent. Red means an error or a destructive action. Nothing else gets
  colour except people's own bot photos. Tokens live in `app/globals.css`.
- **Type:** Onest for everything (it covers Latin and Cyrillic). Geist Mono only for tokens and
  commands. Headings are semibold with tight tracking.
- **Shape:** hairline rules separate rows. Boxes are for inputs, dialogs and the bot demo. No
  shadows, gradients or decorative icons.

## Rules

1. One primary (filled) button per view.
2. Label actions with words. The only bare icon is a dialog's close button.
3. Always show state: what's connected, what's loading, what isn't built yet.
4. An error says what went wrong and what to do, next to the field that caused it.
5. Destructive actions look quiet and ask for confirmation.
6. Main controls are at least 40px tall.
7. Guide first-time setup on the page, one numbered step at a time.
