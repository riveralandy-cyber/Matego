import type { SimceBankQuestion } from './simceQuestionBank';
import { EXPANDED_SIMCE_4B } from './simceExpandedBank4';
import { EXPANDED_SIMCE_6B } from './simceExpandedBank6';
import { EXPANDED_SIMCE_8B } from './simceExpandedBank8';

export const EXPANDED_SIMCE_ITEMS: SimceBankQuestion[] = [
  ...EXPANDED_SIMCE_4B,
  ...EXPANDED_SIMCE_6B,
  ...EXPANDED_SIMCE_8B,
];
