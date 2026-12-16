/**
 * @file src/constants/keyboard-layout.constant.js
 * @description Physical 104-key ANSI keyboard layout definitions (main 60%+, nav cluster, arrow cluster, and numpad) using Web KeyboardEvent.code identifiers.
 * @layer Constant
 * @usedBy HardwareTesterController and KeyboardTesterView.
 */

/**
 * Main keyboard block rows (15u total width across a 60-track 0.25u CSS grid).
 */
export const ANSI_MAIN_ROWS = Object.freeze([
  // Function Row (15u = 60 units)
  [
    { code: 'Escape', label: 'Esc', cols: 4 },
    { spacer: true, id: 'f-gap-0', cols: 4 },
    { code: 'F1', label: 'F1', cols: 4 },
    { code: 'F2', label: 'F2', cols: 4 },
    { code: 'F3', label: 'F3', cols: 4 },
    { code: 'F4', label: 'F4', cols: 4 },
    { spacer: true, id: 'f-gap-1', cols: 2 },
    { code: 'F5', label: 'F5', cols: 4 },
    { code: 'F6', label: 'F6', cols: 4 },
    { code: 'F7', label: 'F7', cols: 4 },
    { code: 'F8', label: 'F8', cols: 4 },
    { spacer: true, id: 'f-gap-2', cols: 2 },
    { code: 'F9', label: 'F9', cols: 4 },
    { code: 'F10', label: 'F10', cols: 4 },
    { code: 'F11', label: 'F11', cols: 4 },
    { code: 'F12', label: 'F12', cols: 4 },
  ],
  // Number Row (15u = 60 units)
  [
    { code: 'Backquote', label: '`', sub: '~', cols: 4 },
    { code: 'Digit1', label: '1', sub: '!', cols: 4 },
    { code: 'Digit2', label: '2', sub: '@', cols: 4 },
    { code: 'Digit3', label: '3', sub: '#', cols: 4 },
    { code: 'Digit4', label: '4', sub: '$', cols: 4 },
    { code: 'Digit5', label: '5', sub: '%', cols: 4 },
    { code: 'Digit6', label: '6', sub: '^', cols: 4 },
    { code: 'Digit7', label: '7', sub: '&', cols: 4 },
    { code: 'Digit8', label: '8', sub: '*', cols: 4 },
    { code: 'Digit9', label: '9', sub: '(', cols: 4 },
    { code: 'Digit0', label: '0', sub: ')', cols: 4 },
    { code: 'Minus', label: '-', sub: '_', cols: 4 },
    { code: 'Equal', label: '=', sub: '+', cols: 4 },
    { code: 'Backspace', label: 'Backspace', cols: 8 },
  ],
  // Top Alpha Row (15u = 60 units)
  [
    { code: 'Tab', label: 'Tab', cols: 6 },
    { code: 'KeyQ', label: 'Q', cols: 4 },
    { code: 'KeyW', label: 'W', cols: 4 },
    { code: 'KeyE', label: 'E', cols: 4 },
    { code: 'KeyR', label: 'R', cols: 4 },
    { code: 'KeyT', label: 'T', cols: 4 },
    { code: 'KeyY', label: 'Y', cols: 4 },
    { code: 'KeyU', label: 'U', cols: 4 },
    { code: 'KeyI', label: 'I', cols: 4 },
    { code: 'KeyO', label: 'O', cols: 4 },
    { code: 'KeyP', label: 'P', cols: 4 },
    { code: 'BracketLeft', label: '[', sub: '{', cols: 4 },
    { code: 'BracketRight', label: ']', sub: '}', cols: 4 },
    { code: 'Backslash', label: '\\', sub: '|', cols: 6 },
  ],
  // Home Alpha Row (15u = 60 units)
  [
    { code: 'CapsLock', label: 'Caps', cols: 7 },
    { code: 'KeyA', label: 'A', cols: 4 },
    { code: 'KeyS', label: 'S', cols: 4 },
    { code: 'KeyD', label: 'D', cols: 4 },
    { code: 'KeyF', label: 'F', cols: 4 },
    { code: 'KeyG', label: 'G', cols: 4 },
    { code: 'KeyH', label: 'H', cols: 4 },
    { code: 'KeyJ', label: 'J', cols: 4 },
    { code: 'KeyK', label: 'K', cols: 4 },
    { code: 'KeyL', label: 'L', cols: 4 },
    { code: 'Semicolon', label: ';', sub: ':', cols: 4 },
    { code: 'Quote', label: "'", sub: '"', cols: 4 },
    { code: 'Enter', label: 'Enter', cols: 9 },
  ],
  // Bottom Alpha Row (15u = 60 units)
  [
    { code: 'ShiftLeft', label: 'L Shift', cols: 9 },
    { code: 'KeyZ', label: 'Z', cols: 4 },
    { code: 'KeyX', label: 'X', cols: 4 },
    { code: 'KeyC', label: 'C', cols: 4 },
    { code: 'KeyV', label: 'V', cols: 4 },
    { code: 'KeyB', label: 'B', cols: 4 },
    { code: 'KeyN', label: 'N', cols: 4 },
    { code: 'KeyM', label: 'M', cols: 4 },
    { code: 'Comma', label: ',', sub: '<', cols: 4 },
    { code: 'Period', label: '.', sub: '>', cols: 4 },
    { code: 'Slash', label: '/', sub: '?', cols: 4 },
    { code: 'ShiftRight', label: 'R Shift', cols: 11 },
  ],
  // Modifier & Space Row (15u = 60 units)
  [
    { code: 'ControlLeft', label: 'L Ctrl', cols: 5 },
    { code: 'MetaLeft', label: 'L Win', cols: 5 },
    { code: 'AltLeft', label: 'L Alt', cols: 5 },
    { code: 'Space', label: 'Space', cols: 25 },
    { code: 'AltRight', label: 'R Alt', cols: 5 },
    { code: 'MetaRight', label: 'R Win', cols: 5 },
    { code: 'ContextMenu', label: 'Menu', cols: 5 },
    { code: 'ControlRight', label: 'R Ctrl', cols: 5 },
  ],
]);

/**
 * Navigation & Arrow block cells across a 3x6 grid.
 */
export const ANSI_NAV_CELLS = Object.freeze([
  { code: 'PrintScreen', label: 'PrtSc', col: 1, row: 1 },
  { code: 'ScrollLock', label: 'ScrLk', col: 2, row: 1 },
  { code: 'Pause', label: 'Pause', col: 3, row: 1 },

  { code: 'Insert', label: 'Ins', col: 1, row: 2 },
  { code: 'Home', label: 'Home', col: 2, row: 2 },
  { code: 'PageUp', label: 'PgUp', col: 3, row: 2 },

  { code: 'Delete', label: 'Del', col: 1, row: 3 },
  { code: 'End', label: 'End', col: 2, row: 3 },
  { code: 'PageDown', label: 'PgDn', col: 3, row: 3 },

  // Row 4 left intentionally blank for chassis breathing room
  { code: 'ArrowUp', label: '↑', col: 2, row: 5 },

  { code: 'ArrowLeft', label: '←', col: 1, row: 6 },
  { code: 'ArrowDown', label: '↓', col: 2, row: 6 },
  { code: 'ArrowRight', label: '→', col: 3, row: 6 },
]);

/**
 * Numpad block cells across a 4x5 key grid (row 1 above holds lock indicators).
 */
export const ANSI_NUMPAD_CELLS = Object.freeze([
  { code: 'NumLock', label: 'Num', col: 1, row: 1 },
  { code: 'NumpadDivide', label: '/', col: 2, row: 1 },
  { code: 'NumpadMultiply', label: '*', col: 3, row: 1 },
  { code: 'NumpadSubtract', label: '-', col: 4, row: 1 },

  { code: 'Numpad7', label: '7', sub: 'Home', col: 1, row: 2 },
  { code: 'Numpad8', label: '8', sub: '↑', col: 2, row: 2 },
  { code: 'Numpad9', label: '9', sub: 'PgUp', col: 3, row: 2 },
  { code: 'NumpadAdd', label: '+', col: 4, row: 2, rowSpan: 2 },

  { code: 'Numpad4', label: '4', sub: '←', col: 1, row: 3 },
  { code: 'Numpad5', label: '5', col: 2, row: 3 },
  { code: 'Numpad6', label: '6', sub: '→', col: 3, row: 3 },

  { code: 'Numpad1', label: '1', sub: 'End', col: 1, row: 4 },
  { code: 'Numpad2', label: '2', sub: '↓', col: 2, row: 4 },
  { code: 'Numpad3', label: '3', sub: 'PgDn', col: 3, row: 4 },
  { code: 'NumpadEnter', label: 'Enter', col: 4, row: 4, rowSpan: 2 },

  { code: 'Numpad0', label: '0', sub: 'Ins', col: 1, row: 5, colSpan: 2 },
  { code: 'NumpadDecimal', label: '.', sub: 'Del', col: 3, row: 5 },
]);

/**
 * Complete flat list of all 104 ANSI physical key codes for verification & count readout.
 */
export const ALL_ANSI_KEY_CODES = Object.freeze([
  ...ANSI_MAIN_ROWS.flat()
    .filter((item) => !item.spacer && item.code)
    .map((item) => item.code),
  ...ANSI_NAV_CELLS.map((item) => item.code),
  ...ANSI_NUMPAD_CELLS.map((item) => item.code),
]);

/**
 * Physical key codes that would otherwise scroll or disturb the page while the Keyboard Tester is focused.
 */
export const KEYBOARD_PREVENT_DEFAULT_CODES = new Set([
  'Tab',
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
  'Backspace',
  'Slash',
  'Enter',
  'NumpadEnter',
  'ContextMenu',
  'PageUp',
  'PageDown',
]);
