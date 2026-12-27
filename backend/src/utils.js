/** Copy only the named fields that are present, so requests cannot set anything else. */
const pick = (source, fields) => Object.fromEntries(
    fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]])
);

/** Read ?page and ?limit safely. */
const readPage = (query, defaultLimit = 20) => {
    const number = (value, fallback) => Math.max(Number.parseInt(value, 10) || fallback, 1);
    const page = number(query.page, 1);
    const limit = Math.min(number(query.limit, defaultLimit), 100);
    return { page, limit, offset: (page - 1) * limit };
};

module.exports = { pick, readPage };
