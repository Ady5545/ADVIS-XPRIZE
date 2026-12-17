import { compileLocalDesign } from '../AutonomousModelEngine/LocalDesignRecipes';
import { isAssemblySpecCommand } from '../AutonomousModelEngine/LocalAssemblySpec';
import { ModelPlanner } from '../AutonomousModelEngine/ModelPlanner';
import type { AutonomousModelPlan } from '../AutonomousModelEngine/ModelTypes';

export function reviewConstruction(query: string) {
  if (isAssemblySpecCommand(query)) return null;
  const spec = compileLocalDesign(query);
  if (spec) {
    if (spec.units === 'm' || spec.targetDimension) return null;
    return spec.name + ' · ' + spec.parts.map(part => part.name).join(', ') +
      '. Your request supplies the design. The recipe supplies the proportions and all unspecified finishes in illustrative model units. To set a physical size, resend the request with a measurement such as “12 cm tall”.';
  }
  if (!/^(?:please )?(?:build|construct|generate|create|make|draw|model)\b/i.test(query.trim())) return null;
  const plan = ModelPlanner.createPlan(query);
  return plan.displayName + ' · ' + (plan.assumptions.join(' ') || 'Unspecified dimensions and appearance use template defaults.') +
    ' ' + (plan.explanation.accuracyDisclosure ?? 'Illustrative geometry.');
}

export function designEvidence(plan: AutonomousModelPlan) {
  const supplied = isAssemblySpecCommand(plan.targetQuery) ? 'Your assembly definition supplied the parts and their specified dimensions.'
    : 'Your request was “' + plan.targetQuery + '”.';
  return [supplied, ...plan.assumptions, plan.explanation.accuracyDisclosure].join(' ');
}
