/**
 * @file src/views/components/layout/test-gear-dropdown.view.jsx
 * @description Compact 2x2 stacked-icon dropdown matching CategoriesDropdown, linking directly to Keyboard, Mouse, Controller, and Audio diagnostics.
 * @layer View
 * @usedBy SiteHeaderView.
 */

import { Gamepad2, Headphones, Keyboard, Mouse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';

const TEST_OPTIONS = [
  {
    tab: 'keyboard',
    label: 'Keyboard',
    Icon: Keyboard,
  },
  {
    tab: 'mouse',
    label: 'Mouse',
    Icon: Mouse,
  },
  {
    tab: 'controller',
    label: 'Controller',
    Icon: Gamepad2,
  },
  {
    tab: 'audio',
    label: 'Audio',
    Icon: Headphones,
  },
];

/**
 * Renders Test Gear 2x2 icon-above-label dropdown matching CategoriesDropdown.
 * @param {{ onClose: () => void }} props - Callback invoked when an option is clicked.
 * @returns {JSX.Element} Test Gear dropdown panel.
 */
export function TestGearDropdown({ onClose }) {
  return (
    <div className="absolute left-1/2 top-full z-50 w-[260px] -translate-x-1/2 pt-3">
      <div className="dt-card dt-dropdown-pop p-3.5 shadow-2xl">
        <div className="grid grid-cols-2 gap-1.5">
          {TEST_OPTIONS.map(({ tab, label, Icon }, idx) => (
            <Link
              key={tab}
              to={`${ROUTE_PATHS.HARDWARE_TESTER}?tab=${tab}`}
              onClick={onClose}
              style={{ '--item-index': idx }}
              className="dt-dropdown-item group flex flex-col items-center justify-center gap-2 rounded-xl border border-transparent px-2 py-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-surface-2 hover:shadow-sm"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-all duration-200 group-hover:scale-110 group-hover:text-primary-text">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-text">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
