import AxeBuilder from '@axe-core/playwright';
import { test as base } from '@playwright/test';
import { knownViolations } from '../test-data/known-a11y-violations';

// WCAG 2.1 level A and AA: the level EN 301 549 and the German BFSG/BITV refer to.
const wcag21aa = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export interface Violation {
  rule: string;
  impact: string;
  element: string;
  help: string;
}

interface Accessibility {
  /** Scans the current page with axe and returns the violations that are not in the known list. */
  scanForNewViolations: () => Promise<Violation[]>;
}

export const test = base.extend<Accessibility>({
  scanForNewViolations: async ({ page }, use, testInfo) => {
    await use(async () => {
      const results = await new AxeBuilder({ page }).withTags(wcag21aa).analyze();
      await testInfo.attach('axe-violations.json', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });

      const newViolations: Violation[] = [];
      for (const violation of results.violations) {
        for (const node of violation.nodes) {
          const element = node.target.join(' ');
          const known = knownViolations.find((k) => k.rule === violation.id && k.html.test(node.html));
          if (known) {
            testInfo.annotations.push({
              type: 'known accessibility violation',
              description: `${violation.id} on ${element}: ${known.reason}`,
            });
          } else {
            newViolations.push({ rule: violation.id, impact: violation.impact ?? 'unknown', element, help: violation.help });
          }
        }
      }
      return newViolations;
    });
  },
});
