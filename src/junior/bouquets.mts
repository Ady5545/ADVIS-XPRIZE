import type { Lesson, Stage, Step } from './learning.mts';

export type BouquetMode = 'shape' | 'height' | 'balance' | 'contrast' | 'focal';
export type ShapeId = 'daisy' | 'tulip' | 'star' | 'bell';
export type HeightId = 'low' | 'mid' | 'tall';
export type PlaceId = 'left' | 'both' | 'right';
export type ToneId = 'blend' | 'mid' | 'pop';
export type FocalId = 'small' | 'giant' | 'back' | 'heart';
export type BalCue = 'needRight' | 'needLeft' | 'needSplit';
export type ContrastCue = 'paleWrap' | 'darkLeaf' | 'coolMix';
export type BouquetCfg = { readonly shape: ShapeId; readonly height: HeightId; readonly place: PlaceId; readonly tone: ToneId; readonly focal: FocalId };
export type BouquetVisual = {
  readonly kind: 'bouquets'; readonly mode: BouquetMode; readonly targetShape?: ShapeId; readonly flank?: readonly [HeightId, HeightId];
  readonly balCue?: BalCue; readonly contrastCue?: ContrastCue; readonly focalFlower?: ShapeId; readonly start: BouquetCfg; readonly solved: BouquetCfg;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
const BASE: BouquetCfg = { shape: 'daisy', height: 'mid', place: 'both', tone: 'blend', focal: 'heart' };
const cfg = (patch: Partial<BouquetCfg>): BouquetCfg => ({ ...BASE, ...patch });
type Spec = [prompt: string, visual: BouquetVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];

function studio(grade: Lesson['grade'], title: string, description: string, teacher: string, transfer: string, steps: [Spec, Spec, Spec]): Lesson {
  return {
    id: `bouquets-${grade}`, version: 1, world: 'creative', grade, art: 'bouquet', title, description, competency: description, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
      stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
    })),
  };
}

export const BOUQUET_LESSONS: Lesson[] = [
  studio(1, 'Pick the Flower Shape', 'Match flower silhouettes by comparing round, cupped, pointed and bell petals.',
    'Ask children to trace petal edges in the air before picking the flower shape that matches the Goal card.',
    'Cut three paper flower heads—a round daisy, a cupped tulip and a pointed star—and sort real leaves or petals beside each shape.', [
      ['Which flower matches the cup shape?',
        { kind: 'bouquets', mode: 'shape', targetShape: 'tulip', start: cfg({ shape: 'daisy' }), solved: cfg({ shape: 'tulip' }) },
        ['Round daisy', 'Cupped tulip', 'Pointed star'], 1, 'Compare the Goal flower’s curved cup against each shape button in the vase.', 'A cupped tulip folds curved petals upward into a smooth bowl.'],
      ['Which flower has five points?',
        { kind: 'bouquets', mode: 'shape', targetShape: 'star', start: cfg({ shape: 'tulip' }), solved: cfg({ shape: 'star' }) },
        ['Cupped tulip', 'Hanging bell', 'Pointed star'], 2, 'Count the sharp tips on the Goal flower and try each shape in the vase.', 'The star lily opens five sharp pointed petals around its centre.'],
      ['Which flower has round petals around a yellow centre?',
        { kind: 'bouquets', mode: 'shape', targetShape: 'daisy', start: cfg({ shape: 'bell' }), solved: cfg({ shape: 'daisy' }) },
        ['Round daisy', 'Pointed star', 'Hanging bell'], 0, 'Look for flat rounded petals radiating evenly around a bright round centre.', 'A daisy arranges rounded petals in a full sunny circle.'],
    ]),
  studio(2, 'Tall, Medium and Short Stems', 'Layer flower heights across Tall, Mid and Low guide lines so every bloom shows.',
    'Point to the dashed Tall, Mid and Low guide lines and ask how stem length changes what stays visible.',
    'Arrange three pencils or twigs at short, medium and tall heights in a cup so none hides behind another.', [
      ['Make the daisy taller than both tulips. Which stem fits?',
        { kind: 'bouquets', mode: 'height', flank: ['mid', 'mid'], start: cfg({ height: 'low' }), solved: cfg({ height: 'tall' }) },
        ['Short', 'Tall', 'Medium'], 1, 'Test Short, Medium and Tall and watch where the yellow daisy sits against the top line.', 'A Tall centre stem crowns the middle above both Mid side tulips.'],
      ['Which stem puts the daisy on the LOW line?',
        { kind: 'bouquets', mode: 'height', flank: ['tall', 'tall'], start: cfg({ height: 'tall' }), solved: cfg({ height: 'low' }) },
        ['Tall', 'Medium', 'Short'], 2, 'Compare all three heights to see which keeps the centre bloom low in front.', 'Placing the centre stem at Short opens room between two Tall side blooms.'],
      ['Make three steps from short to tall. Which stem goes in the middle?',
        { kind: 'bouquets', mode: 'height', flank: ['low', 'tall'], start: cfg({ height: 'low' }), solved: cfg({ height: 'mid' }) },
        ['Medium', 'Short', 'Tall'], 0, 'Set the centre daisy halfway between the Low left tulip and Tall right tulip.', 'A Medium centre stem steps smoothly between Short on the left and Tall on the right.'],
    ]),
  studio(3, 'Balance the Bouquet', 'Spread stems across left and right so the vase sits level without tipping.',
    'Have learners watch the level bubble under the vase as they move stems between Left, Both and Right.',
    'Stand a plastic cup on a ruler balanced on a pencil, then add paper flowers evenly to both sides so it stays flat.', [
      ['Two golden blooms already lean to the left of the vase. Where should you tuck the new pair to level the bouquet?',
        { kind: 'bouquets', mode: 'balance', balCue: 'needRight', start: cfg({ place: 'left' }), solved: cfg({ place: 'right' }) },
        ['Pile more on the left', 'Split one left and one right', 'Add the pair on the right'], 2, 'Try each placement button and watch the vase tilt and level bubble below.', 'Adding two matching blooms on the right gives two on each side so the vase sits level.'],
      ['Two coral tulips pull the bouquet down to the right. Where should you place two matching tulips so the vase sits level?',
        { kind: 'bouquets', mode: 'balance', balCue: 'needLeft', start: cfg({ place: 'right' }), solved: cfg({ place: 'left' }) },
        ['Add both on the left', 'Split one left and one right', 'Keep all on the right'], 0, 'Check which side of the vase is empty and watch the level bubble centre.', 'Placing two tulips on the left balances the two already leaning right.'],
      ['One big bloom stands straight in the centre. How should you place two side daisies so neither side tips?',
        { kind: 'bouquets', mode: 'balance', balCue: 'needSplit', start: cfg({ place: 'left' }), solved: cfg({ place: 'both' }) },
        ['Both on the left', 'One on each side', 'Both on the right'], 1, 'Test all three placements and watch when the vase stands upright on the centre line.', 'Putting one daisy on each side frames the centre bloom with equal weight.'],
    ]),
  studio(4, 'Contrast That Pops', 'Pair bright, deep or warm blooms against wrapping and leaves so flowers never blend in.',
    'Ask students to squint slightly at the bouquet—low-contrast blooms blur into the backdrop while high-contrast blooms pop.',
    'Lay bright and pale scrap paper petals on white tissue and dark green leaves to see which colours stand out sharpest.', [
      ['This bouquet has pale cream paper and white filler. Which flower colour stands out with bold light-and-dark contrast?',
        { kind: 'bouquets', mode: 'contrast', contrastCue: 'paleWrap', start: cfg({ tone: 'blend' }), solved: cfg({ tone: 'pop' }) },
        ['Cream white', 'Soft yellow', 'Deep berry'], 2, 'Test all three shades against the pale cream wrap to see which edges show clearest.', 'Deep berry contrasts sharply against pale cream paper and white filler.'],
      ['Deep forest leaves and dark plum greenery frame these stems. Which flower colour shines clearly against the dark leaves?',
        { kind: 'bouquets', mode: 'contrast', contrastCue: 'darkLeaf', start: cfg({ tone: 'blend' }), solved: cfg({ tone: 'pop' }) },
        ['Dark plum', 'Bright gold', 'Olive green'], 1, 'Try each colour button and look for the blooms that light up against dark foliage.', 'Bright gold pops vividly against deep forest and plum leaves.'],
      ['Cool sky-blue clusters fill the vase. Which flower colour creates warm-against-cool contrast so the blooms pop?',
        { kind: 'bouquets', mode: 'contrast', contrastCue: 'coolMix', start: cfg({ tone: 'blend' }), solved: cfg({ tone: 'pop' }) },
        ['Warm coral', 'Sky blue', 'Soft lilac'], 0, 'Compare cool blues and purples with warm shades beside the icy filler.', 'Warm coral stands out strongly against cool sky-blue clusters.'],
    ]),
  studio(5, 'Find the Focal Point', 'Anchor the bouquet with one clear main flower framed by smaller supporting buds.',
    'Ask pupils where their eyes land first in each layout before choosing which bouquet has one calm focal point.',
    'Draw five small circles on paper, then replace just one near the lower centre with one big detailed flower to create a focal point.', [
      ['The daisies are all small. How can you make just one stand out?',
        { kind: 'bouquets', mode: 'focal', focalFlower: 'daisy', start: cfg({ focal: 'small' }), solved: cfg({ focal: 'heart' }) },
        ['Keep all five buds tiny', 'Put one big daisy in front', 'Make every bloom giant'], 1, 'Test the four layouts and notice where your eyes land first without feeling crowded.', 'One large daisy at the front centre gives the eye a clear star while small buds support it.'],
      ['Five large tulips fill the vase. How can you create one focal point?',
        { kind: 'bouquets', mode: 'focal', focalFlower: 'tulip', start: cfg({ focal: 'giant' }), solved: cfg({ focal: 'heart' }) },
        ['Keep all five blooms giant', 'Hide one tulip behind the rim', 'One big tulip among small buds'], 2, 'Compare five competing giants against a single large bloom with smaller companions.', 'Shrinking four buds lets one tulip stand out as the clear focal point.'],
      ['Where should the big star lily go so it stands out in the centre?',
        { kind: 'bouquets', mode: 'focal', focalFlower: 'star', start: cfg({ focal: 'back' }), solved: cfg({ focal: 'heart' }) },
        ['At the front centre above the vase rim', 'Behind the back edge buds', 'Nowhere — keep only tiny buds'], 0, 'Switch between Back edge and Front centre to see where the largest flower anchors the whole bouquet.', 'Bringing the large star lily to the front centre draws the eye right to the bouquet’s centre.'],
    ]),
];
