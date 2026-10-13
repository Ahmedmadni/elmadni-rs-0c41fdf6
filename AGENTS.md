# Architecture Rules

- Reuse `SectionHeading` with an explicit heading level so each page has one semantic H1 without duplicating visual styles.
- Use `usePublicProperties` for all public listing collections; database rows are the only source of listings so deleted or unpublished properties cannot reappear from static fallbacks.
