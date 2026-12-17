import { mergeTests } from '@playwright/test';
import { test as accessibilityTest } from './accessibility';
import { test as dataTest } from './data';
import { test as pagesTest } from './pages';

export const test = mergeTests(pagesTest, dataTest, accessibilityTest);
export { expect } from '@playwright/test';
