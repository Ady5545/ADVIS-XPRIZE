import { useEffect, useState } from 'react'
import { menuItems, orbs, type OrbId } from '../navigation'
import { resolveChemicalEntity } from '../LearnEngine/ChemistryDatabase'

// Explicit learning tasks take precedence over the subject of a question.
const tasks: [string, RegExp][] = [
  ['practice', /\b(quiz me|quiz on|practice questions|test me|practice problems|practice index)\b/],
  ['lessons', /\b(teach me|lessons? (on|about|in)|lesson plan)\b/],
  ['study', /\b(study to visual|study notes|visuali[sz]e (my |these )?notes)\b/],
]
const subjects: [string, RegExp][] = [
  ['molecules', /\b(molecul\w+|benzene|methane|ethanol|h2o|co2|chemical bonds?|bond angles?|covalent|ionic bonds?)\b/],
  ['engineering', /\b(engines?|pistons?|gearbox|v8|v12|turbocharger|turbines?|mechanical assemblies)\b/],
  ['physics-explainers', /\b(physics explainers?|cantilevers?|bending moments?|beam loads?|(?:forces?|loads?|stress|deflection|bending).*?\bbeams?|beams? .*?(?:forces?|loads?|stress|deflection|bending))\b/],
  ['flow-explainer', /\b(flow explainer|fluid (flow|circulation|dynamics)|data flow|laminar|turbulent flow)\b/],
  ['cad-lab', /\b(cad|step files?|mechanical brackets?|3d model(l?ing)?)\b/],
  ['innovation-lab', /\b(innovation lab|inventions?|design idea|prototype my)\b/],
  ['pattern-studio', /\b(pattern studio|sewing|garment|fabric drape|clothing patterns?|dress patterns?)\b/],
  ['electronics-bench', /\b(electronics bench|circuits?|arduino|esp32|breadboard|resistors?)\b/],
  ['robot-templates', /\b(robots?|robotic arms?|robot templates?)\b/],
]
type Destination = { parent: OrbId; moon?: string }
export function resolveGuidance(text: string): Destination | null {
  const query = text.toLowerCase().trim()
  if (/\b(don't|don’t|do not|not|never|instead of|cancel|stop)\b/.test(query)) return null
  const matches = (rules: typeof tasks) => rules.filter(([, pattern]) => pattern.test(query)).map(([id]) => id)
  let ids = matches(tasks)
  const topics = matches(subjects)
  const entity = query.replace(/^(?:explain|describe|what is|tell me about|show me) (?:the )?/, '').replace(/[?.!]+$/, '')
  if (!topics.includes('molecules') && resolveChemicalEntity(entity, true)) topics.push('molecules')
  if (!ids.length && (topics.length || /\bscientific demonstrations?\b/.test(query)) &&
      /\b(demonstrate|demonstrations?|animate)\b/.test(query)) ids = ['demonstration']
  if (!ids.length && topics.length && /\b(compare|versus|vs|difference between)\b/.test(query)) ids = ['compare']
  if (!ids.length) ids = topics
  const destinations = menuItems.filter(item => item.orb && ids.includes(item.id))
  const parent = destinations[0]?.orb
  if (parent) {
    if (destinations.some(item => item.orb !== parent)) return null
    return destinations.length === 1 ? { parent, moon: destinations[0].id } : { parent }
  }
  const families = orbs.filter(orb => new RegExp('\\b' + orb.label.toLowerCase() + ' (tools|planet|orb)\\b').test(query))
  return families.length === 1 ? { parent: families[0].id } : null
}

export function useGuidance(enabled: boolean, focused: OrbId | null, still: boolean) {
  const [request, setRequest] = useState<Destination | null>(null)
  const [arrived, setArrived] = useState<Destination | null>(null)
  function suggest(text: string) {
    const next = enabled && text ? resolveGuidance(text) : null
    setRequest(next && (!focused || focused === next.parent) ? next : null)
  }
  useEffect(() => {
    if (!request) return
    function clear() { setRequest(null) }
    if (!enabled || (focused && focused !== request.parent)) { clear(); return }
    const arrival = window.setTimeout(() => setArrived(request), focused ? 350 : 900)
    const expiry = window.setTimeout(clear, 5000)
    window.addEventListener('pointerdown', clear, true)
    window.addEventListener('keydown', clear, true)
    document.addEventListener('visibilitychange', clear)
    return () => {
      clearTimeout(arrival)
      clearTimeout(expiry)
      window.removeEventListener('pointerdown', clear, true)
      window.removeEventListener('keydown', clear, true)
      document.removeEventListener('visibilitychange', clear)
    }
  }, [enabled, focused, request])
  return { guide: enabled ? request : null, arrived: still || arrived === request, suggest }
}
