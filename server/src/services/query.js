const DEFAULT_PAGE_NUM = 1;
const DEFAULT_LIMIT_NUM = 0;

function getPagination(query) {
  const page = Math.abs(query.page) || DEFAULT_PAGE_NUM;
  const limit = Math.abs(query.limit) || DEFAULT_LIMIT_NUM;
  const skip = (page - 1) * limit;

  return {
    skip,
    limit,
  };
}

export { getPagination };
