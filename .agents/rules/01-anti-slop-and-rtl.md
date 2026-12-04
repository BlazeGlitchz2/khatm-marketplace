# Rule 01: Anti-Slop & Arabic RTL Engineering

- Load `@DESIGN.md` and `antislop` + `antislop-ui` + `antislop-human` + `antislop-layoutmobile` + `antislop-copywriting` before any UI work.
- Set `dir={locale === 'ar' ? 'rtl' : 'ltr'}` and `lang={locale === 'ar' ? 'ar-EG' : 'en'}` on root `<html>`.
- Use 100% Tailwind logical CSS utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`). Never use `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`.
- Wrap inline English names, SKUs, `+20` numbers, and EGP numerals in `<bdi>`.
- Zero em dashes (`—`), zero decorative emojis, zero pill badges above H1, zero drop shadows on cards, zero `hover:scale-*`, zero `transition-all`.
- Every control uses native HTML (`<button>`, `<a href>`), meets `>=44x44px` tap targets on mobile, has visible `:focus-visible`, and passes WCAG AA contrast (`4.5:1` text, `3:1` large/non-text).
