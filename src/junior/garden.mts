import type { Lesson, Stage, Token } from './learning.mts';

type Panel = [Token, string];
type Question = [prompt: string, choices: string[], correct: number, explanation: string, hint: string];
const stages: Stage[] = ['Watch', 'Try together', 'Try on your own'];

// Keep the picture strip in view so readers can look back for evidence.
function strip(
  lesson: Omit<Lesson,'steps'|'version'>,
  panels: [Panel, Panel, Panel],
  questions: [Question, Question, Question],
): Lesson {
  const frames = panels.map(([token, caption]) => ({token, caption}));
  return {...lesson, version:1, steps:questions.map(([prompt,choices,correct,explanation,hint],i)=>({
    stage:stages[i], visual:{kind:'story',frames}, prompt,choices,correct,explanation,hint,
  }))};
}

export const GARDEN_LESSONS: Lesson[] = [
  strip({
    id:'tiny-wings', world:'science', grade:1, title:'Tiny wings', art:'caterpillar',
    description:'Meet a changing caterpillar.', competency:'Recognise three stages after hatching.',
    teacher:'Explain that a caterpillar hatches from an egg. Trace the three pictures.',
    transfer:'Curl up like a chrysalis. Open your arms like wings.',
  }, [['caterpillar','I eat leaves.'],['chrysalis','I change inside.'],['butterfly','I can fly!']], [
    ['Who eats the leaves?',['Caterpillar','Butterfly'],0,'The hungry caterpillar eats leaves to grow.','Point to the first picture.'],
    ['What comes just before wings?',['Egg','Chrysalis'],1,'The butterfly grows inside a chrysalis.','Look one picture back from the wings.'],
    ['Which one can fly?',['Chrysalis','Caterpillar','Butterfly'],2,'The adult butterfly has wings for flying.','Find two wide pairs of wings.'],
  ]),
  strip({
    id:'leaf-lunch', world:'story', grade:2, title:'Lunch on a leaf', art:'leaf',
    description:'Follow three clues in order.', competency:'Connect events using before and after.',
    teacher:'Read aloud and point to each picture as the action changes.',
    transfer:'Tell a friend what you did before and after lunch.',
  }, [['leaf','Mina finds a leaf.'],['caterpillar','A caterpillar bites it.'],['bird','A bird lands nearby.']], [
    ['What does Mina find first?',['A bird','A leaf','A seed'],1,'Mina finds the leaf before the visitors arrive.','Start with picture one.'],
    ['What does “it” mean?',['The leaf','The bird','Mina'],0,'The caterpillar bites the leaf Mina found.','Look back at what Mina found.'],
    ['What happens just before the bird lands?',['Mina flies','A bird sings','A caterpillar bites'],2,'The bite is in the middle picture, just before the landing.','Move back one picture from the bird.'],
  ]),
  strip({
    id:'thirsty-garden', world:'story', grade:3, title:'The thirsty garden', art:'water',
    description:'Find a cause and its effect.', competency:'Infer a reason from a sequence of clues.',
    teacher:'Ask which clues suggest the plant needs water.',
    transfer:'Draw a before and after scene and link it with “because”.',
  }, [['sun','Hot days dry the soil.'],['leaf','The leaves droop.'],['water','Tara waters the plant.']], [
    ['What dried the soil?',['A flood','Hot weather','A cold night'],1,'Several hot days dried the soil.','Read the line under the sun.'],
    ['How might a drooping leaf look?',['Hanging down','Standing tall','Spinning fast'],0,'A drooping leaf bends down.','Imagine your arms when they feel tired.'],
    ['Why did Tara bring water?',['To wash a pot','To cool herself','To help the plant'],2,'Dry soil and drooping leaves suggest the plant needs water.','Put the first two clues together.'],
  ]),
  strip({
    id:'quiet-visitor', world:'story', grade:4, title:'The quiet visitor', art:'butterfly',
    description:'Read between the lines.', competency:'Infer intention from actions and figurative language.',
    teacher:'Ask for a line that supports each idea about Ravi.',
    transfer:'Describe an animal as a visitor without naming it. Ask someone to guess.',
  }, [['flower','Ravi waits by a bloom.'],['butterfly','A pair of sails lands.'],['book','He sketches without moving closer.']], [
    ['What does “a bloom” mean here?',['A book','A flower','A sail'],1,'A bloom is an open flower.','Match the first phrase to its picture.'],
    ['What are the “sails”?',['Boat parts','Petals','Butterfly wings'],2,'The writer compares the wide wings to sails.','Look for something broad that catches the air.'],
    ['Why might Ravi keep his distance?',['To avoid scaring it','To find a boat','To plant seeds'],0,'Staying back lets Ravi watch the visitor undisturbed.','Think about what a sudden step might do.'],
  ]),
  strip({
    id:'garden-report', world:'story', grade:5, title:'The garden report', art:'book',
    description:'Test a claim against the clues.', competency:'Separate observation, opinion and unsupported claims.',
    teacher:'Ask how long the observer watched and which days are missing.',
    transfer:'Write one observation and one opinion about the same view.',
  }, [['book','Monday, ten minutes.'],['butterfly','Four butterflies visited.'],['flower','“Our garden is the best!”']], [
    ['Which line reports a count?',['Monday','Four butterflies visited','Our garden is the best'],1,'Four is the number the observer recorded.','Look for a quantity of visitors.'],
    ['Which word signals an opinion?',['Visited','Monday','Best'],2,'Best is a judgement. Another observer could disagree.','Find a word that expresses a preference.'],
    ['Which claim does the report support?',['Four visited in ten minutes','Four visit every day','No other insects visit'],0,'A single Monday observation tells us only about those ten minutes.','Check the time covered by the notes.'],
  ]),
  strip({
    id:'pollen-trip', world:'science', grade:5, title:'A pollen journey', art:'flower',
    description:'Trace pollen between flowers.', competency:'Model pollination and predict what happens if transfer stops.',
    teacher:'Use two flowers of the same species. Distinguish pollination from later fertilisation.',
    transfer:'Use two paper flowers and a pencil tip to model how pollen travels.',
  }, [['flower','Anthers make pollen.'],['butterfly','Pollen sticks to a visitor.'],['flower','A stigma receives pollen.']], [
    ['Where does pollen start?',['Root','Anther','Stigma'],1,'Anthers produce pollen grains.','Follow the route from the first flower.'],
    ['What does the butterfly carry?',['Pollen','Seeds','Roots'],0,'Pollen can cling to the butterfly as it feeds.','Look for what sticks during a visit.'],
    ['When is pollination complete?',['A seed sprouts','A bud opens','Pollen reaches a stigma'],2,'Transfer from anther to stigma is pollination.','Trace the journey to its destination.'],
  ]),
  strip({
    id:'garden-fractions', world:'maths', grade:5, title:'Fractions in flight', art:'butterfly',
    description:'Find parts of a group.', competency:'Use equivalent fractions and complements of a set.',
    teacher:'Make three groups of four counters. Move one group at a time.',
    transfer:'Group twelve small objects to show two different names for one third.',
  }, [['flock12','12 butterflies in all'],['flock4','4 on flowers'],['flock8','8 on leaves']], [
    ['What fraction are on flowers?',['4/12','4/8','8/12'],0,'Four of the twelve butterflies are on flowers.','Use the total as the bottom number.'],
    ['What is 4/12 in simplest form?',['1/4','1/3','2/3'],1,'Divide both numbers by four to get one third.','How many groups of four make twelve?'],
    ['What fraction are on leaves, simplified?',['1/3','3/4','2/3'],2,'Eight of twelve is two groups of four out of three groups.','Subtract the flower share from one whole.'],
  ]),
];
