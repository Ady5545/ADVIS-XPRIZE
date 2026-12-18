// Shared by the home screen, lesson navigation and offline checks.
export const worlds = [
  { id: 'maths', title: 'Maths World', subtitle: 'Count, share and measure.' },
  { id: 'story', title: 'Story World', subtitle: 'Read and build stories.' },
  { id: 'science', title: 'Science & Our World', subtitle: 'Explore life and Earth.' },
  { id: 'invent', title: 'Build & Invent', subtitle: 'Build, test and code.' },
  { id: 'creative', title: 'Creative World', subtitle: 'Make art and music.' },
] as const;

export type World = typeof worlds[number]['id'];
export function worldTitle(world:World) {
  return worlds.find(item=>item.id===world)!.title;
}
