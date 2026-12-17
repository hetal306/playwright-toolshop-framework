export interface KnownViolation {
  /** axe rule id, e.g. "button-name". */
  rule: string;
  /** Matched against the element's HTML as axe reports it (axe's CSS selectors change with the page). */
  html: RegExp;
  reason: string;
}

// Accessibility problems Toolshop has today (public site and release 2.5, Dec 2026). The tests report them
// in the HTML report and fail on anything not in this list. Remove an entry once Toolshop fixes it.
export const knownViolations: KnownViolation[] = [
  {
    rule: 'button-name',
    html: /class="btn btn-outline-secondary"/,
    reason: 'show/hide password button has only an eye icon and no accessible name',
  },
  {
    rule: 'label-content-name-mismatch',
    html: /id="language"/,
    reason: 'language button is named "Select language" but shows the language code (e.g. "EN")',
  },
  {
    rule: 'label-content-name-mismatch',
    html: /data-test="nav-cart"/,
    reason: 'cart link is named "cart" but shows the item count',
  },
  {
    rule: 'list',
    html: /^<ul\b/,
    reason: 'subcategory lists in the product filter contain elements other than <li>',
  },
];
