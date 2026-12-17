function toCoverageResponse(coverage) {
  return {
    id: coverage.id,
    name: coverage.name,
    created_at: coverage.created_at,
    updated_at: coverage.updated_at
  };
}

function toCoverageListResponse(coverages) {
  return coverages.map(toCoverageResponse);
}

module.exports = { toCoverageResponse, toCoverageListResponse };
