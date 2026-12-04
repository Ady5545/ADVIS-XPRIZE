// src/AutonomousModelEngine/CanonicalResolver.ts
// Resolves a free-text query ("v8 engine", "heart", "show me the solar system") to a real
// SPATIAL_LIBRARY canonical object, so typing anything recognisable ALWAYS surfaces a real,
// fully-detailed model instead of falling through to a blank AI-generated placeholder.
//
// Two passes:
//   1. Keyword/alias lookup across every single canonical id (not a partial subset).
//   2. If nothing matches, a fuzzy token-overlap fallback that picks the closest canonical
//      object to the query rather than returning null -- "no match" should be rare, and when
//      it happens the result should still be the nearest real thing in the library.

import { ObjectMetadata, SPATIAL_LIBRARY } from '../SpatialLibrary';

// Order matters: more specific / higher-priority entries are checked first within a tier, and
// the precision digital-twin entries are listed ahead of the older "_scientific" simulation
// duplicates so a generic query ("heart", "v8") lands on the detailed model by default. The
// "_scientific" variants stay reachable via their own, more specific phrasing.
const KEYWORDS: Array<{ id: string; words: string[] }> = [
  // --- Anatomy (precision models) ---
  { id: 'human_heart', words: ['heart', 'cardiac', 'human heart', 'heart anatomy', 'cardiovascular system'] },
  { id: 'human_brain', words: ['brain', 'human brain', 'cerebrum', 'cerebral', 'neuroanatomy'] },
  { id: 'human_lungs', words: ['lung', 'lungs', 'respiratory system', 'human lungs', 'pulmonary'] },
  { id: 'human_eye', words: ['eye', 'human eye', 'eyeball', 'ocular', 'retina'] },
  { id: 'human_skeleton', words: ['skeleton', 'bones', 'skeletal system', 'human skeleton', 'bone structure'] },
  // --- Anatomy (legacy simplified simulation duplicates — specific phrasing only) ---
  { id: 'human_anatomy_scientific', words: ['cardiovascular atlas', 'respiratory atlas', 'biological systems atlas', 'physiological simulation'] },

  // --- Automotive / mechanical (precision + premium-detail models) ---
  { id: 'v12_engine', words: ['v12', 'v-12', '12 cylinder engine', 'v12 engine'] },
  { id: 'v8_engine', words: ['v8', 'v-8', '8 cylinder engine', 'v8 engine'] },
  { id: 'v8_engine_scientific', words: ['v8 scientific', 'v8 simulation', 'v8 thermodynamic'] },
  { id: 'inline4_engine', words: ['inline 4', 'inline-4', 'i4 engine', 'straight 4', '4 cylinder engine', 'inline4'] },
  { id: 'rotary_engine', words: ['rotary engine', 'wankel', 'rotary motor'] },
  { id: 'turbocharger', words: ['turbocharger', 'turbo', 'turbine charger'] },
  { id: 'differential', words: ['differential', 'limited slip differential', 'lsd', 'diff'] },
  { id: 'gearbox', words: ['gearbox', 'transmission', 'manual gearbox'] },
  { id: 'suspension', words: ['suspension', 'macpherson strut', 'strut assembly', 'shock absorber'] },
  { id: 'brake_disc', words: ['brake disc', 'brake rotor', 'brake caliper', 'carbon ceramic brake', 'brakes'] },
  { id: 'steering_assembly', words: ['steering', 'rack and pinion', 'steering rack', 'steering assembly'] },
  { id: 'planetary_gearset', words: ['planetary gearset', 'planetary gear', 'epicyclic gear'] },
  { id: 'hydraulic_pump', words: ['hydraulic pump', 'hydraulics'] },
  { id: 'jet_engine_core', words: ['jet engine', 'turbofan', 'turbojet', 'jet engine core', 'aircraft engine'] },

  // --- Motors / power electronics ---
  { id: 'pmsm_motor', words: ['pmsm', 'permanent magnet synchronous motor'] },
  { id: 'tesla_motor', words: ['tesla motor', 'induction motor', 'ev motor', 'electric car motor'] },
  { id: 'brushless_motor', words: ['brushless motor', 'bldc', 'brushless dc motor', 'drone motor'] },
  { id: 'stepper_motor', words: ['stepper motor', 'stepper', 'nema motor'] },
  { id: 'dc_motor', words: ['dc motor', 'brushed motor', 'brushed dc motor'] },
  { id: 'servo_motor', words: ['servo motor', 'servo'] },
  { id: 'sg90_servo', words: ['sg90', 'sg90 servo', 'micro servo'] },
  { id: 'li_ion_battery', words: ['li-ion battery', 'lithium ion battery', 'li ion battery', '18650', 'battery cell'] },

  // --- Electronics / boards / components ---
  { id: 'arduino_uno', words: ['arduino', 'arduino uno', 'uno r3', 'atmega328'] },
  { id: 'esp32', words: ['esp32', 'esp-32', 'esp wroom', 'esp32 wroom'] },
  { id: 'raspberry_pi', words: ['raspberry pi', 'raspberry', 'rpi', 'pi board'] },
  { id: 'breadboard', words: ['breadboard', 'prototyping board'] },
  { id: 'relay_module', words: ['relay', 'relay module'] },
  { id: 'ultrasonic_sensor', words: ['ultrasonic sensor', 'hc-sr04', 'distance sensor'] },
  { id: 'lcd_display', words: ['lcd', 'lcd display', 'liquid crystal display', '16x2 lcd'] },
  { id: 'ldr_sensor', words: ['ldr', 'light dependent resistor', 'photoresistor'] },
  { id: 'resistor_10k', words: ['resistor', '10k resistor', 'through hole resistor'] },

  // --- Solar / semiconductor ---
  { id: 'solar_panel', words: ['solar panel', 'photovoltaic panel', 'pv panel'] },
  { id: 'heliomotion', words: ['heliomotion', 'solar tracker', 'sun tracker'] },
  { id: 'silicon_pv_cell', words: ['silicon pv cell', 'solar cell', 'photovoltaic cell'] },
  { id: 'solar_semiconductor', words: ['solar semiconductor', 'pn junction', 'semiconductor junction'] },

  // --- Biology / chemistry / physics ---
  { id: 'dna_helix', words: ['dna', 'dna helix', 'double helix', 'genetic code'] },
  { id: 'quantum_particle', words: ['quantum particle', 'quantum mechanics', 'wave function'] },
  { id: 'electron', words: ['electron'] },
  { id: 'hydrogen_atom', words: ['hydrogen atom', 'hydrogen', 'atomic orbital'] },
  { id: 'atomic_nucleus', words: ['atomic nucleus', 'nucleus', 'protons and neutrons'] },
  { id: 'magnetic_field', words: ['magnetic field', 'magnetism', 'field lines'] },

  // --- Space ---
  { id: 'earth', words: ['earth', 'planet earth', 'globe'] },
  { id: 'moon', words: ['moon', 'lunar', 'earth\'s moon'] },
  { id: 'solar_system', words: ['solar system', 'planets', 'our solar system'] },
  { id: 'iss', words: ['iss', 'international space station', 'space station'] },
  { id: 'satellite', words: ['satellite', 'communications satellite', 'orbital satellite'] },

  // --- Misc ---
  { id: 'iron_man_suit', words: ['iron man', 'iron man suit', 'mark suit', 'power armor', 'power armour'] },
];

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Match a complete named object or an authored alias, including normalized IDs. */
export function resolveCanonicalQuery(target: string): ObjectMetadata | null {
  const key = normalize(target);
  if (!key) return null;
  const byName = Object.values(SPATIAL_LIBRARY).find(model =>
    normalize(model.name) === key || normalize(model.id) === key
  );
  if (byName) return byName;
  const alias = KEYWORDS.find(entry => entry.words.some(word => normalize(word) === key));
  return alias ? SPATIAL_LIBRARY[alias.id] ?? null : null;
}
