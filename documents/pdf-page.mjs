// Where a page is in a PDF, by the number printed on it. Pure, and plain JavaScript (its types: pdf-page.d.mts), so a
// script or a test that Node runs as it is can load it too.

/** The page of the PDF that a printed page number is on; null for a number the PDF does not print. */
export function pdfPage(printed, rule) {
  if (rule.printed) return (Object.hasOwn(rule.printed, printed.trim()) ? rule.printed[printed.trim()] : null) ?? Object.entries(rule.printed).find(([k]) => /^\d+$/.test(k) && Number(k) === Number(printed))?.[1] ?? null;
  const parse = (s) => /^(?:(\d+)-)?(\d+)$/.exec(s.trim());
  const first = parse(rule.first ?? '1');
  let at = parse(printed);
  if (!first || !at) return null;
  if (!first[1] && at[1]) at = parse(at[1]); // "15-16" in a document without chapters is a range
  if (!at || (first[1] ?? '') !== (at[1] ?? '')) return null;
  const n = Number(at[2]);
  const one = Number(first[2]);
  const spreads = rule.spreads ? Number(parse(rule.spreads)?.[2] ?? NaN) : Infinity;
  if (n < one || Number.isNaN(spreads)) return null;
  return n < spreads ? n - one + 1 : spreads - one + 1 + Math.floor((n - spreads) / 2);
}
