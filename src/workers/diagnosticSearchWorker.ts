/**
 * STRATA BACKGROUND DIAGNOSTIC & SEARCH WEB WORKER
 *
 * Runs non-blocking full-text search across crops, problems, remedies, and symptoms
 * in a dedicated background thread. Prevents UI jank, thread lockups, and frame drops
 * during high-speed cashier barcode scanning on budget Android devices (3GB RAM).
 */

interface SearchWorkerMessage {
  type: 'INIT' | 'SEARCH' | 'APPEND_REMEDY';
  query?: string;
  tenantId?: string;
  entities?: any[];
  problems?: any[];
  remedies?: any[];
  newRemedy?: any;
}

let cachedEntities: any[] = [];
let cachedProblems: any[] = [];
let cachedRemedies: any[] = [];

self.onmessage = (event: MessageEvent<SearchWorkerMessage>) => {
  const { type, query, tenantId, entities, problems, remedies, newRemedy } = event.data;

  if (type === 'INIT') {
    if (entities) cachedEntities = entities;
    if (problems) cachedProblems = problems;
    if (remedies) cachedRemedies = remedies;
    self.postMessage({ type: 'INIT_ACK', count: cachedProblems.length });
    return;
  }

  if (type === 'APPEND_REMEDY' && newRemedy) {
    cachedRemedies.push(newRemedy);
    self.postMessage({ type: 'APPEND_ACK', remedyId: newRemedy.id });
    return;
  }

  if (type === 'SEARCH') {
    const cleanQuery = (query || '').trim().toLowerCase();
    if (!cleanQuery) {
      // Return top recommended problems by default
      const defaultResults = cachedProblems.slice(0, 10).map((prob) => {
        const entity = cachedEntities.find((e) => e.id === prob.entity_id) || null;
        const matchingRemedies = cachedRemedies.filter(
          (r) => r.problem_id === prob.id && (r.tenant_id === null || r.tenant_id === tenantId)
        );
        return {
          entity,
          problem: prob,
          remedies: matchingRemedies,
          relevanceScore: 1,
        };
      });
      self.postMessage({ type: 'SEARCH_RESULTS', query, results: defaultResults });
      return;
    }

    const tokens = cleanQuery.split(/\s+/).filter(Boolean);
    const scoredResults: any[] = [];

    for (const prob of cachedProblems) {
      const entity = cachedEntities.find((e) => e.id === prob.entity_id);
      const entityText = entity ? `${entity.name} ${entity.variety_or_model || ''} ${entity.category}`.toLowerCase() : '';
      const probText = `${prob.problem_name} ${prob.vernacular_name || ''} ${(prob.symptoms || []).join(' ')}`.toLowerCase();

      const matchingRemedies = cachedRemedies.filter(
        (r) => r.problem_id === prob.id && (r.tenant_id === null || r.tenant_id === tenantId)
      );
      const remedyText = matchingRemedies
        .map((r) => `${r.title} ${r.description} ${r.dosage_instructions} ${r.farmer_attribution || ''}`)
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const token of tokens) {
        if (probText.includes(token)) score += 10;
        if (entityText.includes(token)) score += 8;
        if (remedyText.includes(token)) score += 5;
      }

      if (score > 0) {
        scoredResults.push({
          entity,
          problem: prob,
          remedies: matchingRemedies,
          relevanceScore: score,
        });
      }
    }

    // Sort by relevance score descending and yield top 15 results
    scoredResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
    const paginated = scoredResults.slice(0, 15);

    self.postMessage({ type: 'SEARCH_RESULTS', query, results: paginated });
  }
};
