# 3dVerse TODO

Tracks outstanding work. Update as items land.

## Now
- [ ] Add friend's sandbox credentials to local `.env` and Netlify env vars
      (`PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_ENV=sandbox`,
      `VITE_PAYPAL_CLIENT_ID`)
- [ ] Scope `PAYPAL_ENV` per deploy context in Netlify: sandbox for previews,
      live for production only
- [ ] Run verification check 8: full sandbox purchase end to end, confirm
      captured amount matches catalog price for the chosen variant
- [ ] Run verification check 9: double-capture the same order ID, confirm no
      double charge
- [ ] Confirm the PayPal button iframe renders once real
      `VITE_PAYPAL_CLIENT_ID` is in place (ERR_ABORTED was likely the
      placeholder)
- [x] Decide whether `phase3.md` planning doc belongs in the repo — no;
      matches convention (`3dverse-TODO.md`, `3dverse-phase-4-design.md`,
      and every prior phase doc have always stayed untracked, never
      committed). Left as an untracked local file.
- [x] Phase 3 PR: covered by PR #3

## Blocked on client / external
- [ ] FormSubmit token swap in `src/utils/config.ts`: requires one manual
      form submission and email confirmation (Phase 1 deferred item)
- [ ] Live PayPal Client ID and Secret for production, plus confirm the
      account is live-enabled (may need PayPal verification if it has never
      processed live payments)

## Phase 4: premium redesign
- [x] Run `3dverse-phase-4-design.md` with Claude Code
      (branch `phase-4/premium-redesign`, 6 commits, pushed) — build and
      lint clean, pricing/checkout data flow untouched (verified via diff)
- [x] Includes fixes for two known Phase 1 bugs:
      cart counter mismatch (FloatingCartButton vs nav badge, both now sum
      quantity) and review carousel contrast failure (peek cards no longer
      fade real text)
- [x] Rebrand revision (2026-10-19): typography and palette rebuilt to
      match the logo's athletic look (Barlow Condensed + Barlow, logo
      red/blue, kit-stripe motif), self-hosted fonts, layout fixes across
      every page. See `MODERNIZATION_STATUS.md`.
- [x] Browser verification pass: 360px/1440px overflow on all routes,
      keyboard pass (drawer, variant buttons, reviews, mobile menu),
      reduced-motion check, screenshots, both cart counters agree
- [ ] Lighthouse performance 90+ on mobile: currently 88-89 (Home) and 85
      (product page) locally, A11y/BP 100, CLS 0. Gap is JS-gated LCP;
      try route-level code splitting
- [x] Confirm real made-to-order turnaround time for the product page copy
      (agent left a TODO comment in `SingleProduct.tsx`; "3-5 business
      days" is the design brief's placeholder, not sourced)
- [ ] Confirm "two best-selling categories" for the cart drawer empty
      state — agent linked Miscellaneous / Replica Houses arbitrarily
      (TODO comment in `CartDrawer.tsx`, no sales data available to rank)
- [x] Phase 4 PR: covered by PR #3

## Legal pages
- [x] Privacy Policy, Terms of Service, Shipping & Returns pages
      (branch `feature/legal-pages`, stacked on Phase 4, pushed)
- [ ] Owner confirms the drafted decisions listed in
      `MODERNIZATION_STATUS.md` (governing law, no data selling,
      portfolio use, pricing-error and refund terms, production times)
- [ ] Optional: lawyer review before launch
- [x] Resolve the "Ships in 3-5 business days" product-page placeholder
      vs. the production times on the Shipping & Returns page
- [x] PR #3 open (carries Phases 3, 4 and legal pages)
- [ ] Confirm the automatic order email arrives via FormSubmit (with the
      sandbox purchase)

## Later / unscoped
- [x] 6 high-severity npm advisories (brace-expansion, js-yaml, nanoid,
      postcss, react-router), deferred from Phase 3, batch into a
      dependency pass
- [ ] Server-side order persistence (launch checklist Tier 3: orders
      currently exist only as FormSubmit emails and in the PayPal dashboard)
- [ ] Full WCAG 2.1 AA pass beyond Phase 2 scope
- [ ] Final launch checklist pass (Tier 0 + Tier 3) on the deployed site
      before calling the project done

## Done
- [x] Phase 1: a11y and hardening, merged to main
- [x] Phase 2: consolidation, responsiveness, perf (Home 94/96/96, product
      90-92/100/100), pushed
- [x] Phase 3: server-side price authority, variant-flattened catalog SKUs,
      tamper tests A/B/C passing, branch pushed
