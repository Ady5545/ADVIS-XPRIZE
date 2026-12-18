import type {Page} from '@playwright/test';
import {LESSONS} from '../src/junior/learning.mts';

export function answer(page:Page,id:string,step:number,index:number){
  const name=LESSONS.find(l=>l.id===id)!.steps[step].choices[index];
  return page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name,exact:true});
}
