/**
 * @file src/views/components/product/specs-table.view.jsx
 * @description Clean two-column technical specifications table for Product Detail pages.
 * @layer View
 * @usedBy ProductDetailPage.
 */

/**
 * Renders product key-value technical specifications.
 * @param {{ specs: Record<string, string> }} props - Specifications dictionary.
 * @returns {JSX.Element} Specifications table card.
 */
export function SpecsTable({ specs = {} }) {
  const entries = Object.entries(specs);
  if (entries.length === 0) return null;

  return (
    <div className="dt-card overflow-hidden">
      <table className="w-full text-left text-sm">
        <tbody>
          {entries.map(([key, value], idx) => (
            <tr key={key} className={idx % 2 === 0 ? 'bg-surface' : 'bg-surface-2/50'}>
              <th
                scope="row"
                className="w-2/5 border-b border-border/60 px-4 py-3 font-medium text-text-muted"
              >
                {key}
              </th>
              <td className="border-b border-border/60 px-4 py-3 font-mono text-xs sm:text-sm text-text">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
