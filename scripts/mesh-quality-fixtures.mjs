// Shared synthetic local assembly specs for Node and browser profiling. No user data.
const part = (id, shape, size = [1, 1, 1], extra = {}) => ({ id, name: id, shape, size, ...extra });
const sweep = (id, offset = 0) => part(id, 'sweep', [1, 1, .2], {
  path: [[0, 0, 0], [.8, .2, 0], [1, 1, 0]], radius: .08, position: [offset, 0, 0],
});
export const fixtures = [
  { name: 'small', parts: [part('box', 'box', [3, .2, 2]), part('pin', 'cylinder', [.25, 1, .25])] },
  { name: 'mixed', parts: [part('box', 'box'), part('sphere', 'sphere'), part('ring', 'torus'), sweep('tube')] },
  { name: 'large', parts: [
    ...Array.from({ length: 48 }, (_, i) => part('sphere' + i, 'sphere', [1, 1, 1], { position: [i, 0, 0] })),
    ...Array.from({ length: 24 }, (_, i) => part('ring' + i, 'torus', [1, 1, .3], { position: [i, 2, 0] })),
    ...Array.from({ length: 8 }, (_, i) => sweep('tube' + i, i)),
  ] },
];
