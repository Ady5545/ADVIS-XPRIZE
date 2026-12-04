export const FABRIC_SWATCHES={solid:'Solid colour',pinstripe:'Pinstripe',gingham:'Gingham check',woven:'Woven texture'} as const;
export type FabricSwatch=keyof typeof FABRIC_SWATCHES;
export function isFabricSwatch(value:unknown):value is FabricSwatch{
  return typeof value==='string'&&Object.prototype.hasOwnProperty.call(FABRIC_SWATCHES,value);
}
/** Original repeating grayscale appearance tiles. Not textile mechanics or a measured print scale. */
export function fabricSwatchPixels(swatch:FabricSwatch):{width:number;height:number;pixels:Uint8Array}{
  const width=64,height=64,pixels=new Uint8Array(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    let shade=255;
    if(swatch==='pinstripe')shade=x%16<2?115:242;
    else if(swatch==='gingham')shade=x<32&&y<32?255:x>=32&&y>=32?118:180;
    else if(swatch==='woven')shade=222+((x+y)%2===0?20:-12)+(x%8===0||y%8===0?-14:0);
    const i=(y*width+x)*4;pixels[i]=shade;pixels[i+1]=shade;pixels[i+2]=shade;pixels[i+3]=255;
  }
  return {width,height,pixels};
}
