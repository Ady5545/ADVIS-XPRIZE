import type { Lesson } from './learning.mts';

export type CoinValue = 1 | 2 | 5 | 10;
export type ShopItem = 'pencil' | 'notebook' | 'crayons';

export type ShopVisual = {
  kind: 'shop';
  item: ShopItem;
  itemLabel: string;
  price: number;
  paid: readonly CoinValue[];
};

export const SHOP_LESSON: Lesson = {
  id: 'shop',
  version: 1,
  world: 'maths',
  grade: 3,
  title: 'Market Shop',
  description: 'Pay with coins and count the change.',
  competency: 'Count Indian rupee coins and find change from small purchases.',
  art: 'coin',
  teacher: 'Ask learners to name each coin and count up from the price to the amount paid. Use real or paper ₹1, ₹2, ₹5 and ₹10 coins to act out giving change.',
  transfer: 'Pretend an eraser costs ₹6 and you pay with a ₹10 coin. Use buttons or paper coins to count out the change.',
  steps: [
    {
      stage: 'Watch',
      prompt: 'A pencil costs ₹7. You pay with ₹10. How much change should you get?',
      visual: { kind: 'shop', item: 'pencil', itemLabel: 'Pencil', price: 7, paid: [10] },
      choices: ['₹2', '₹3', '₹4'],
      correct: 1,
      explanation: '₹10 − ₹7 = ₹3. Count up from ₹7: ₹8, ₹9, ₹10 — that is ₹3 in change.',
      hint: 'Start at ₹7 and count up to ₹10. How many more rupees make ₹10?',
      retryHints: {
        0: '₹7 + ₹2 = ₹9, which is ₹1 short of ₹10. Count one more.',
        2: '₹7 + ₹4 = ₹11, which is more than ₹10. Count up from 7 to 10.',
      },
    },
    {
      stage: 'Try together',
      prompt: 'A notebook costs ₹14. You pay with two ₹10 coins. How much change is left?',
      visual: { kind: 'shop', item: 'notebook', itemLabel: 'Notebook', price: 14, paid: [10, 10] },
      choices: ['₹4', '₹8', '₹6'],
      correct: 2,
      explanation: 'Two ₹10 coins make ₹20. ₹20 − ₹14 = ₹6 in change (a ₹5 coin and a ₹1 coin).',
      hint: 'Add the paid coins first: ₹10 + ₹10 = ₹20. Then count up from ₹14 to ₹20.',
      retryHints: {
        0: '₹14 + ₹4 = ₹18, which is less than ₹20. Keep counting up to ₹20.',
        1: '₹14 + ₹8 = ₹22, which is more than ₹20. Try a smaller amount.',
      },
    },
    {
      stage: 'Try on your own',
      prompt: 'Crayons cost ₹18. You pay with three ₹10 coins. How much change do you get?',
      visual: { kind: 'shop', item: 'crayons', itemLabel: 'Crayons', price: 18, paid: [10, 10, 10] },
      choices: ['₹12', '₹22', '₹14'],
      correct: 0,
      explanation: 'Three ₹10 coins make ₹30. ₹30 − ₹18 = ₹12 in change (a ₹10 coin and a ₹2 coin).',
      hint: 'Three ₹10 coins make ₹30. Count from ₹18 to ₹20, then from ₹20 to ₹30.',
      retryHints: {
        1: '₹18 + ₹22 = ₹40, which is more than ₹30. Subtract ₹18 from ₹30.',
        2: '₹18 + ₹14 = ₹32, which is ₹2 too much. Try two rupees less.',
      },
    },
  ],
};
