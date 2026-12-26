// Latvian: 1, 21, 31... use the singular form, but 11 does not
export function pluralize(count, one, many) {
  return count % 10 === 1 && count % 100 !== 11 ? one : many;
}
