function toCategoryResponse(category) {
  return {
    id: category.id,
    name: category.name,
    created_at: category.created_at,
    updated_at: category.updated_at
  };
}

function toCategoryListResponse(categories) {
  return categories.map(toCategoryResponse);
}

module.exports = { toCategoryResponse, toCategoryListResponse };
