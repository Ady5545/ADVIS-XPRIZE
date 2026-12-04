/** Only the latest import may publish results to the current CAD workspace. */
export function createCadImportGate() {
  let sourceGeneration = 0;
  let comparisonGeneration = 0;
  return {
    startSource() {
      const generation = ++sourceGeneration;
      ++comparisonGeneration;
      return () => generation === sourceGeneration;
    },
    startComparison() {
      const generation = ++comparisonGeneration;
      return () => generation === comparisonGeneration;
    },
    invalidateComparison() { ++comparisonGeneration; },
    invalidateAll() { ++sourceGeneration; ++comparisonGeneration; },
  };
}
