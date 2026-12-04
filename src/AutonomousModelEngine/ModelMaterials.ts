/** Visual PBR presets. These are not certified material properties. */
export type SurfaceFinish={roughness:number;metalness:number;clearcoat:number};
export type SurfacePreset={label:string;color:string;finish:SurfaceFinish};
export const SURFACE_PRESETS={
  steel:{label:'Steel',color:'#9da9af',finish:{roughness:.32,metalness:.85,clearcoat:.06}},
  aluminium:{label:'Aluminium',color:'#b6bec6',finish:{roughness:.24,metalness:.90,clearcoat:.08}},
  copper:{label:'Copper',color:'#b77b57',finish:{roughness:.31,metalness:.87,clearcoat:.06}},
  brass:{label:'Brass',color:'#b99a54',finish:{roughness:.28,metalness:.83,clearcoat:.08}},
  plastic:{label:'Matte plastic',color:'#d4d6d4',finish:{roughness:.57,metalness:0,clearcoat:.04}},
  ceramic:{label:'Glazed ceramic',color:'#e8e1d3',finish:{roughness:.23,metalness:0,clearcoat:.46}},
  wood:{label:'Satin wood',color:'#966e4a',finish:{roughness:.57,metalness:0,clearcoat:.12}},
  rubber:{label:'Rubber',color:'#282b2e',finish:{roughness:.89,metalness:0,clearcoat:0}},
  fabric:{label:'Fabric',color:'#d7cab4',finish:{roughness:.9,metalness:0,clearcoat:0}},
  paintedMetal:{label:'Gloss painted metal',color:'#4b6681',finish:{roughness:.21,metalness:.24,clearcoat:.63}},
} satisfies Record<string,SurfacePreset>;

export type SurfacePresetId=keyof typeof SURFACE_PRESETS;
export function getSurfacePreset(name:string):SurfacePreset|undefined{
  const normalized=name.trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ');
  const aliases:Record<string,SurfacePresetId>={
    'stainless steel':'steel',metal:'steel',aluminum:'aluminium',
    pvc:'plastic','matte plastic':'plastic','glazed ceramic':'ceramic',
    wooden:'wood','satin wood':'wood','painted metal':'paintedMetal','gloss painted metal':'paintedMetal',
  };
  const key=Object.prototype.hasOwnProperty.call(aliases,normalized)?aliases[normalized]:normalized;
  if(!Object.prototype.hasOwnProperty.call(SURFACE_PRESETS,key))return undefined;
  const preset=SURFACE_PRESETS[key as SurfacePresetId];
  return {...preset,finish:{...preset.finish}};
}
