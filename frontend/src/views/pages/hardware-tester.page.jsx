/**
 * @file src/views/pages/hardware-tester.page.jsx
 * @description Test Gear utility (/hardware-tester) with persistent tab state for ANSI Keyboard, Pointer-Trail Mouse, Controller, and Stereo Speaker diagnostics.
 * @layer View
 * @usedBy AppRoutes.
 */

import { Gamepad2, Headphones, Keyboard, Mouse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import {
  TESTER_TABS,
  useTesterTabController,
} from '../../controllers/hardware-tester.controller.js';
import { RgbLightLine } from '../components/common/rgb-light-line.view.jsx';
import { AudioTester } from '../components/hardware-tester/audio-tester.view.jsx';
import { ControllerTester } from '../components/hardware-tester/controller-tester.view.jsx';
import { KeyboardTester } from '../components/hardware-tester/keyboard-tester.view.jsx';
import { MouseTester } from '../components/hardware-tester/mouse-tester.view.jsx';

const TAB_ICONS = {
  keyboard: Keyboard,
  mouse: Mouse,
  controller: Gamepad2,
  audio: Headphones,
};

/**
 * Renders the Test Gear page with responsive sidebar/top-scroller navigation while keeping tab state alive across switches.
 * @returns {JSX.Element} Test Gear page view.
 */
export function HardwareTesterPage() {
  const { activeTab, setActiveTab } = useTesterTabController();

  return (
    <div className="dt-container space-y-8 py-8 md:py-12">
      <div className="space-y-2 border-b border-border pb-6">
        <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
          <Link to={ROUTE_PATHS.HOME} className="hover:text-text">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text">Test Gear</span>
        </nav>
        <div className="inline-block max-w-full space-y-2">
          <h1 className="font-heading text-3xl font-bold text-text md:text-4xl">Test Gear</h1>
          <RgbLightLine />
        </div>
        <p className="max-w-2xl text-sm text-text-muted">
          Verify switches, sensors, thumbsticks, and stereo speaker drivers online for free. All
          diagnostic tabs preserve your test progress while switching tools.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Sidebar tabs on desktop, horizontal top scroller on mobile */}
        <aside className="min-w-0 lg:col-span-3">
          <nav
            aria-label="Hardware test categories"
            className="dt-thin-scroll flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {TESTER_TABS.map((tab) => {
              const Icon = TAB_ICONS[tab.id];
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`flex min-h-[46px] shrink-0 items-center gap-3 rounded-control border px-4 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary text-white shadow-violet-glow'
                      : 'border-border bg-surface text-text-muted hover:border-primary/50 hover:text-text'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Diagnostic Tool Stage — panels stay mounted to preserve progress across tab switches */}
        <section className="dt-card min-w-0 p-5 sm:p-7 lg:col-span-9">
          <div className={activeTab === 'keyboard' ? 'block' : 'hidden'}>
            <KeyboardTester isActive={activeTab === 'keyboard'} />
          </div>
          <div className={activeTab === 'mouse' ? 'block' : 'hidden'}>
            <MouseTester isActive={activeTab === 'mouse'} />
          </div>
          <div className={activeTab === 'controller' ? 'block' : 'hidden'}>
            <ControllerTester isActive={activeTab === 'controller'} />
          </div>
          <div className={activeTab === 'audio' ? 'block' : 'hidden'}>
            <AudioTester isActive={activeTab === 'audio'} />
          </div>
        </section>
      </div>

      {/* How to test your gear */}
      <section className="dt-card p-6">
        <h2 className="font-heading text-lg font-bold text-text">How to test your gear</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Choose Keyboard to inspect individual switches and anti-ghosting by physical{' '}
          <code className="font-mono text-xs text-signal-text">event.code</code>, Mouse to trace
          sensor smoothness and check all 5 buttons plus polling rate, Controller to verify
          thumbstick deadzones via the Gamepad API, or Audio to confirm Left/Right stereo speaker
          imaging. Looking for an upgrade?{' '}
          <Link
            to={ROUTE_PATHS.PRODUCTS}
            className="dt-link-pill px-2.5 py-1 text-xs text-primary-text"
          >
            Shop All Gear
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
