/** `/learn/concept/?chapter=&concept=`: one concept on one page (root-cause panel N2). */
export function conceptHref(chapterId: string, conceptId: string): string {
  return `/learn/concept/?${new URLSearchParams({ chapter: chapterId, concept: conceptId }).toString()}`;
}
