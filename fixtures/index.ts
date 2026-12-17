import { mergeTests } from '@playwright/test';
import { test as dataTest } from './data';
import { test as pagesTest } from './pages';

export const test = mergeTests(pagesTest, dataTest);
export { expect } from '@playwright/test';
