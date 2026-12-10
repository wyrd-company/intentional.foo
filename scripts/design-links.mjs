// Whether a link points into a design document in a source repository: a
// specification, technical design, decision record or the like. The user
// documentation (docs/user/) is the only part of a repository's docs/ that the
// site links to. A GitHub ref can contain slashes (epic/cli-move), so the ref
// is whatever lies between blob/tree/raw and the first /docs/<directory>/.
export const designDirectories = [
  'adr', 'assumptions', 'concepts', 'decisions', 'designs', 'domain-models', 'features', 'jobs',
  'personas', 'policies', 'risks', 'specifications', 'specs', 'standards', 'technical-designs', 'terms',
];

const design = new RegExp(
  `^https?://(?:github\\.com/wyrd-company/[^/]+/(?:blob|tree|raw)/|raw\\.githubusercontent\\.com/wyrd-company/[^/]+/).+?/docs/(?:${designDirectories.join('|')})(?:[/?#]|$)`,
);

export const isDesignLink = (ref) => design.test(ref);
