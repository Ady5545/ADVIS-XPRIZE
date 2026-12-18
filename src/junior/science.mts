import type { Lesson, Stage, Step } from './learning.mts';

export type ScienceVisual = {
  kind: 'science';
  experiment: 'shadows' | 'sprout' | 'rain' | 'earth';
  start: number;
  result: number;
};

function experiment(id: ScienceVisual['experiment'], details: Omit<Lesson,'id'|'version'|'world'|'steps'>,
  examples: [number, number, string, string[], number, string, string][]): Lesson {
  const stages: Stage[] = ['Watch','Try together','Try on your own'];
  const steps = examples.map(([start,result,prompt,choices,correct,explanation,hint],i): Step => ({
    stage: stages[i], prompt, choices, correct, explanation, hint,
    visual: {kind:'science', experiment:id, start, result},
  }));
  return {...details, id, version:1, world:'science', steps};
}

export const SCIENCE_LESSONS: Lesson[] = [
  experiment('shadows', {
    grade:3, title:'Torch & Shadows', art:'torch', description:'Move a light around a post.',
    competency:'Predict shadow direction and compare lengths as light angle changes.',
    teacher:'Keep the post fixed. Ask learners to point where the shadow will end before each reveal.',
    transfer:'Stand a pencil on a table. Move a torch from one side to the other. Trace both shadows.',
  }, [
    [1,0,'Move the torch to low left. Which way will the shadow point?',
      ['Left','Right','Straight up'],1,'The post blocks light from the left. Its shadow falls to the right.','Follow the light past the post.'],
    [0,1,'Move the torch from low left to high left. What happens to the shadow?',
      ['It gets shorter','It gets longer','It stays the same'],0,'The steeper beam reaches the ground closer to the post.','Compare the ends of the shadows with the marks on the ground.'],
    [1,2,'Move the torch to low right. Where will the shadow fall?',
      ['On the right','Above the torch','On the left'],2,'Light comes from the right now. The post casts its shadow to the left.','Imagine the beam travelling in a straight line.'],
  ]),
  experiment('sprout', {
    grade:2, title:'Seed to Sprout', art:'sprout', description:'Look under the soil as a bean grows.',
    competency:'Order germination stages and identify roots and shoots.',
    teacher:'Model a warm, moist bean with air. Explain that the pictures skip ahead over several days.',
    transfer:'Draw a bean today. With an adult, observe a bean on damp cotton over several days and draw what changes.',
  }, [
    [0,1,'What grows out of this bean first?',
      ['A root','A flower','A leaf'],0,'A tiny root comes out first. It takes in water.','Look closely at the seed coat.'],
    [1,2,'Which part grows up towards the light?',
      ['The root','The shoot','The soil'],1,'The shoot grows upwards as the root grows down.','Look for the part that reaches above the soil.'],
    [2,3,'What opens at the top of the growing shoot?',
      ['More roots','New seeds','Leaves'],2,'Leaves open and use light to make food for the plant.','Compare the top of the plant in the last two pictures.'],
  ]),
  experiment('rain', {
    grade:4, title:'Make It Rain', art:'cloud', description:'Follow water from a lake to a cloud and back.',
    competency:'Connect evaporation, condensation and rainfall in the water cycle.',
    teacher:'Arrows stand for invisible water vapour. Ask what changes when moist air cools.',
    transfer:'Look at droplets on the outside of a cold glass. Explain where that water came from.',
  }, [
    [0,1,'The Sun warms the lake. What can some water become?',
      ['Sand','Water vapour','Ice'],1,'Some liquid water turns into invisible vapour. This is evaporation.','Think about what happens to a puddle on a sunny day.'],
    [1,2,'Water vapour cools high in the sky. What forms a cloud?',
      ['Tiny water drops','Smoke','Sunlight'],0,'Water vapour turns into tiny drops. This is condensation.','Think of the mist on a cool mirror after a warm shower.'],
    [2,3,'Cloud drops join and grow heavy. What happens next?',
      ['They turn to dust','They stop moving','They fall as rain'],2,'Larger drops fall as rain. Water can collect in the lake again.','Trace the path back to the lake.'],
  ]),
  experiment('earth', {
    grade:3, title:'Earth Day & Night', art:'globe', description:'Turn Earth and follow one town.',
    competency:'Relate local day and night to rotation relative to the Sun.',
    teacher:'This is a view from above the North Pole. The little house marks one town. Keep the Sun fixed while Earth turns.',
    transfer:'Mark a town on a ball. Turn it beside a lamp and show when the town has day and night.',
  }, [
    [0,2,'Turn Earth half a turn. Will the town have day or night?',
      ['Day','Night'],1,'The town turns away from the Sun and enters night.','Follow the house as Earth turns.'],
    [2,0,'Turn another half turn. What returns to the town?',
      ['Daylight','Night'],0,'The town faces the Sun again. It is daytime.','Look at which side of Earth receives sunlight.'],
    [0,0,'After one full turn, where is the town?',
      ['On the opposite side','Back where it started'],1,'A full turn brings the town back to the same side. This takes about one day.','Follow the house for four quarter turns.'],
  ]),
];
