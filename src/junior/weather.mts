import type { Lesson, Stage } from './learning.mts';

export const days = ['Monday','Tuesday','Wednesday','Thursday'];
export type Sky = 'Sunny' | 'Rainy' | 'Cloudy';
export type WeatherVisual = {
  kind:'weather';
  readings:readonly Sky[] | readonly number[];
  highlight:readonly number[];
  average:boolean;
};

const stages:Stage[] = ['Watch','Try together','Try on your own'];
type Entry = [readings:WeatherVisual['readings'], highlight:number[], prompt:string,
  choices:string[], correct:number, explanation:string, hint:string];

function diary(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,
  entries:[Entry,Entry,Entry]):Lesson {
  return {
    id:'weather-'+grade,version:1,world:'science',grade,title,description,teacher,transfer,
    art:'weather',competency:description,
    steps:entries.map(([readings,highlight,prompt,choices,correct,explanation,hint],i)=>({
      stage:stages[i],prompt,visual:{kind:'weather',readings,highlight,average:grade===5},choices,correct,explanation,hint,
    })),
  };
}

export const WEATHER_LESSONS = [
  diary(1,'Look at the sky','Match sky pictures to days.',
    'Point to the icons. Say each day aloud and ask children to mime its weather.',
    'Draw the sky you see today. Tell someone what your picture means.',[
    [['Rainy','Sunny','Cloudy'],[1],'Which day shows sunshine?',days.slice(0,3),1,'Tuesday has a sun with rays.','Look for a round sun with lines around it.'],
    [['Sunny','Cloudy','Rainy'],[2],'Which day shows falling rain?',days.slice(0,3),2,'Wednesday has drops below the cloud.','Look below each cloud.'],
    [['Cloudy','Rainy','Sunny'],[0],'Which day shows a cloud without rain?',days.slice(0,3),0,'Monday shows a cloud with no drops.','Find a cloud, then check for drops.'],
  ]),
  diary(2,'Weather tally','Count days with matching skies.',
    'Count each matching picture once. Ask how to check whether any day was missed.',
    'Keep a four-day sky diary. Count how often you draw the same symbol.',[
    [['Rainy','Cloudy','Rainy','Sunny'],[0,2],'How many rainy days?',['1','2','3'],1,'Monday and Wednesday both show rain.','Mark each picture with drops.'],
    [['Sunny','Sunny','Cloudy','Sunny'],[0,1,3],'How many sunny days?',['3','2','4'],0,'Three days show the sun. Only Wednesday has a cloud.','Tap each sun once.'],
    [['Cloudy','Rainy','Rainy','Rainy'],[0],'How many days show no rain?',['0','3','1'],2,'Only Monday has no raindrops.','A cloud can appear without rain.'],
  ]),
  diary(3,'Rain gauge readers','Compare daily rainfall in millimetres.',
    'Each gauge shows one day of rain on the same scale. Explain that mm means millimetres.',
    'Sketch two rain gauges filled to 3 mm and 8 mm. Circle the wetter day.',[
    [[2,8,4],[1],'Which day had the most rain?',days.slice(0,3),1,'Tuesday had 8 mm, the highest mark.','Compare the tops of the blue bars.'],
    [[0,5,3],[0],'Which day had no rain?',days.slice(0,3),0,'Monday recorded 0 mm. The gauge is empty.','Look for a gauge with no water.'],
    [[6,2,8,4],[2],'Which day had twice Thursday’s rain?',days.slice(0,3),2,'Thursday had 4 mm. Twice 4 mm is 8 mm.','Double the reading for Thursday.'],
  ]),
  diary(4,'Rainfall sums','Combine and compare rain over several days.',
    'Clear the selection between comparisons. Ask when to add readings and when to subtract.',
    'Draw a two-day rainfall chart that adds up to 10 mm in two different ways.',[
    [[4,5,8],[0,1],'How much rain fell on Monday and Tuesday together?',['9 mm','8 mm','17 mm'],0,'4 mm plus 5 mm makes 9 mm.','Select just the first two days.'],
    [[6,2,9,3],[1,2],'How much more rain fell on Wednesday than Tuesday?',['11 mm','6 mm','7 mm'],2,'The difference is 9 mm minus 2 mm, or 7 mm.','Count the gap between the two water levels.'],
    [[2,5,4,6],[1,3],'Which pair of days had 11 mm in total?',['Mon + Wed','Tue + Thu','Wed + Thu'],1,'Tuesday had 5 mm and Thursday had 6 mm. Together they make 11 mm.','Select a pair, check its total and then clear it.'],
  ]),
  diary(5,'Even out the rain','Find average rainfall, including dry days.',
    'Imagine pouring all the rain into one container and sharing it equally across the days. Include zero readings.',
    'Make three unequal stacks of counters. Redistribute them so each stack has the same number.',[
    [[2,8],[0,1],'What is the average daily rainfall for these two days?',['10 mm','5 mm','6 mm'],1,'Share 10 mm equally across two days. That gives 5 mm per day.','Find the total, then divide by two.'],
    [[0,6,9],[0,1,2],'What is the daily average across all three days?',['5 mm','6 mm','15 mm'],0,'The total is 15 mm. Divide by all three days, including the dry day, to get 5 mm.','A dry day still counts as a day.'],
    [[8,2,3,3],[0,1,2,3],'If the rain fell evenly over four days, how much would fall each day?',['3 mm','8 mm','4 mm'],2,'The four readings add to 16 mm. One fourth of 16 mm is 4 mm.','Add all four readings, then share the total equally.'],
  ]),
];
