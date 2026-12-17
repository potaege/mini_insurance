function toInsurerResponse(insurer) {
  return {
    id: insurer.id,
    name: insurer.name,
    created_at: insurer.created_at,
    updated_at: insurer.updated_at
  };
}

function toInsurerListResponse(insurers) {
  return insurers.map(toInsurerResponse);
}

module.exports = { toInsurerResponse, toInsurerListResponse };
