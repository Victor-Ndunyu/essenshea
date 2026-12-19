type Collection = { title: string; notes: string[] };

// Only answer catalogue questions. Stock, order edits and custom sourcing require separate checks.
export function ownerScentAnswer(text: string, collections: Collection[]): string | null {
  const command = text.trim().match(/^\/(?:scents|fragrances)(?:\s+(.+))?$/i);
  const list = /^(?:(?:please )?(?:show|list)(?: me)?(?: all)?(?: our| the)? (?:scents|fragrances)|what (?:scents|fragrances) (?:do we (?:have|offer|list)|are (?:available|listed)))\s*[?.!]?$/i.test(text.trim());
  if (!command && !list) return null;
  const term = (command?.[1] || '').trim().toLowerCase();
  const matches = collections.map(group => ({
    title: group.title,
    notes: group.notes.filter(name => !term || (name + ' ' + group.title).toLowerCase().includes(term)),
  })).filter(group => group.notes.length);
  if (!matches.length) return 'No matching name in the fragrance library. Customers can request an unlisted scent in the custom form. Confirm sourcing and price before promising it.';
  const count = new Set(matches.flatMap(group => group.notes)).size;
  return [
    count + (count === 1 ? ' scent listed' : ' scents listed') + ' · Stock not verified',
    ...matches.map(group => group.title + '\n' + group.notes.join(', ')),
    'Use /scents vanilla to search. Check availability and blend compatibility before confirming an order.',
  ].join('\n\n');
}
