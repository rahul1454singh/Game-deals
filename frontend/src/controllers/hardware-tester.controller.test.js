/**
 * @file src/controllers/hardware-tester.controller.test.js
 * @description Unit tests for ANSI Keyboard layout & safe preventDefault rules, Mouse polling/counters, and Web Audio StereoPannerNode + AnalyserNode cleanup.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, renderHook } from '@testing-library/react';
import { ALL_ANSI_KEY_CODES } from '../constants/keyboard-layout.constant.js';
import {
  computeRollingPollingHz,
  mapVolumePercentToSafeGain,
  shouldPreventKeyboardDefault,
  useAudioTesterController,
  useKeyboardTesterController,
  useMouseTesterController,
} from './hardware-tester.controller.js';

describe('hardware-tester controllers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('ANSI keyboard layout & shouldPreventKeyboardDefault', () => {
    it('defines all 104 ANSI keys with distinct left/right modifiers and numpad codes', () => {
      expect(ALL_ANSI_KEY_CODES).toHaveLength(104);
      expect(new Set(ALL_ANSI_KEY_CODES).size).toBe(104);
      expect(ALL_ANSI_KEY_CODES).toContain('ShiftLeft');
      expect(ALL_ANSI_KEY_CODES).toContain('ShiftRight');
      expect(ALL_ANSI_KEY_CODES).toContain('ControlLeft');
      expect(ALL_ANSI_KEY_CODES).toContain('ControlRight');
      expect(ALL_ANSI_KEY_CODES).toContain('Numpad1');
      expect(ALL_ANSI_KEY_CODES).toContain('Digit1');
      expect(ALL_ANSI_KEY_CODES).toContain('NumpadEnter');
    });

    it('prevents disturbing page keys only while focused and never blocks browser shortcuts', () => {
      // Unfocused must never prevent default
      expect(shouldPreventKeyboardDefault({ code: 'Space', ctrlKey: false }, false)).toBe(false);
      expect(shouldPreventKeyboardDefault({ code: 'Tab', ctrlKey: false }, false)).toBe(false);

      // Focused blocks page-disturbing unmodified keys
      for (const code of [
        'Tab',
        'Space',
        'ArrowDown',
        'F1',
        'F12',
        'Backspace',
        'Slash',
        'Enter',
        'ContextMenu',
        'PageUp',
        'PageDown',
      ]) {
        expect(
          shouldPreventKeyboardDefault(
            { code, ctrlKey: false, metaKey: false, altKey: false },
            true
          )
        ).toBe(true);
      }

      // Focused passes regular letters and browser shortcuts cleanly
      expect(shouldPreventKeyboardDefault({ code: 'KeyW', ctrlKey: false }, true)).toBe(false);
      expect(shouldPreventKeyboardDefault({ code: 'KeyW', ctrlKey: true }, true)).toBe(false);
      expect(shouldPreventKeyboardDefault({ code: 'KeyT', ctrlKey: true }, true)).toBe(false);
      expect(shouldPreventKeyboardDefault({ code: 'F4', altKey: true }, true)).toBe(false);
    });
  });

  describe('useKeyboardTesterController', () => {
    it('tracks ShiftLeft vs ShiftRight by physical code, preserves tested progress across tab hide, and clears active keys on blur/stop', () => {
      const { result, rerender } = renderHook(
        ({ isActive }) => useKeyboardTesterController(isActive),
        {
          initialProps: { isActive: true },
        }
      );

      const preventDefaultMock = vi.fn();

      // Ignores keystrokes before stage focus
      act(() => {
        result.current.handleKeyDown({
          code: 'ShiftLeft',
          key: 'Shift',
          preventDefault: preventDefaultMock,
        });
      });
      expect(result.current.testedKeys.size).toBe(0);

      // Focus stage and type Space + ShiftLeft + ShiftRight
      act(() => {
        result.current.handleStageFocus();
      });
      expect(result.current.isFocused).toBe(true);

      act(() => {
        result.current.handleKeyDown({
          code: 'Space',
          key: ' ',
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          preventDefault: preventDefaultMock,
          getModifierState: () => false,
        });
        result.current.handleKeyDown({
          code: 'ShiftLeft',
          key: 'Shift',
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          preventDefault: preventDefaultMock,
          getModifierState: () => false,
        });
      });

      expect(preventDefaultMock).toHaveBeenCalledTimes(1);
      expect(result.current.activeKeys.has('Space')).toBe(true);
      expect(result.current.activeKeys.has('ShiftLeft')).toBe(true);
      expect(result.current.activeKeys.has('ShiftRight')).toBe(false);
      expect(result.current.testedKeys.has('Space')).toBe(true);
      expect(result.current.testedKeys.has('ShiftLeft')).toBe(true);

      // Window blur clears held activeKeys while retaining testedKeys progress
      act(() => {
        window.dispatchEvent(new Event('blur'));
      });
      expect(result.current.activeKeys.size).toBe(0);
      expect(result.current.isFocused).toBe(false);
      expect(result.current.hasBlurred).toBe(true);
      expect(result.current.testedKeys.has('Space')).toBe(true);

      // Switching tabs keeps testedKeys intact when returning
      rerender({ isActive: false });
      rerender({ isActive: true });
      expect(result.current.testedKeys.has('Space')).toBe(true);
      expect(result.current.testedKeys.has('ShiftLeft')).toBe(true);

      // Stop testing clears focus & held keys; reset clears tested keys
      act(() => {
        result.current.stopTesting();
        result.current.resetKeyboardTest();
      });
      expect(result.current.testedKeys.size).toBe(0);
      expect(result.current.lastEvent).toBeNull();
    });
  });

  describe('useMouseTesterController & polling helper', () => {
    it('computes polling rate estimates from millisecond deltas safely', () => {
      const buf = [];
      expect(computeRollingPollingHz(buf, 0.01)).toBeNull();
      expect(computeRollingPollingHz(buf, 120)).toBeNull();
      expect(computeRollingPollingHz(buf, 1)).toBe(1000);
      expect(computeRollingPollingHz(buf, 1)).toBe(1000);
    });

    it('tracks 5-button clicks, wheel direction, and resets cleanly', () => {
      const { result } = renderHook(() => useMouseTesterController(true));

      act(() => {
        result.current.handlePointerDown({
          button: 2,
          clientX: 100,
          clientY: 120,
          pointerType: 'mouse',
          preventDefault: vi.fn(),
        });
        result.current.handlePointerDown({
          button: 4,
          clientX: 110,
          clientY: 130,
          pointerType: 'mouse',
          preventDefault: vi.fn(),
        });
        result.current.handleWheel({ deltaY: -120, preventDefault: vi.fn() });
      });

      expect(result.current.clickCounts[2]).toBe(1);
      expect(result.current.clickCounts[4]).toBe(1);
      expect(result.current.testedButtons.has(2)).toBe(true);
      expect(result.current.testedButtons.has(4)).toBe(true);
      expect(result.current.scrollCount.up).toBe(1);
      expect(result.current.wheelDir).toBe('up');

      act(() => {
        result.current.handlePointerUp({ button: 2 });
        result.current.resetMouseTest();
      });

      expect(result.current.clickCounts[2]).toBe(0);
      expect(result.current.testedButtons.size).toBe(0);
      expect(result.current.scrollCount.up).toBe(0);
    });
  });

  describe('useAudioTesterController & volume cap', () => {
    it('maps volume percentage into safe capped Web Audio gain range', () => {
      expect(mapVolumePercentToSafeGain(0)).toBe(0);
      expect(mapVolumePercentToSafeGain(30)).toBeLessThanOrEqual(0.1);
      expect(mapVolumePercentToSafeGain(100)).toBeLessThanOrEqual(0.28);
      expect(mapVolumePercentToSafeGain(250)).toBeLessThanOrEqual(0.28);
    });

    it('creates AudioContext lazily on click, pans channels via StereoPannerNode, and cleans up on unmount', async () => {
      const panCalls = [];
      const stopSpy = vi.fn();
      const closeSpy = vi.fn().mockResolvedValue(undefined);
      const resumeSpy = vi.fn().mockResolvedValue(undefined);

      const MockAudioContext = vi.fn(function MockCtx() {
        this.state = 'suspended';
        this.currentTime = 0;
        this.destination = {};
        this.resume = resumeSpy;
        this.close = closeSpy;
        this.createOscillator = () => ({
          type: 'sine',
          frequency: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
          start: vi.fn(),
          stop: stopSpy,
          disconnect: vi.fn(),
        });
        this.createGain = () => ({
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
            setTargetAtTime: vi.fn(),
          },
          connect: vi.fn(),
          disconnect: vi.fn(),
        });
        this.createStereoPanner = () => ({
          pan: {
            setValueAtTime: (val) => panCalls.push(val),
          },
          connect: vi.fn(),
          disconnect: vi.fn(),
        });
        this.createAnalyser = () => ({
          fftSize: 256,
          frequencyBinCount: 128,
          smoothingTimeConstant: 0.8,
          connect: vi.fn(),
          disconnect: vi.fn(),
          getByteFrequencyData: vi.fn(),
          getByteTimeDomainData: vi.fn(),
        });
      });

      const originalAudioCtx = window.AudioContext;
      window.AudioContext = MockAudioContext;

      const { result, rerender, unmount } = renderHook(
        ({ isActive }) => useAudioTesterController(isActive),
        { initialProps: { isActive: true } }
      );

      // Must NOT instantiate AudioContext before user gesture
      expect(MockAudioContext).not.toHaveBeenCalled();

      await act(async () => {
        await result.current.playStereoTone('left');
      });

      expect(MockAudioContext).toHaveBeenCalledTimes(1);
      expect(resumeSpy).toHaveBeenCalled();
      expect(panCalls).toContain(-1);
      expect(result.current.activeChannel).toBe('left');
      expect(result.current.testedChannels.has('left')).toBe(true);

      // Switching away from Audio tab stops active playback while preserving testedChannels
      rerender({ isActive: false });
      expect(result.current.activeChannel).toBeNull();
      expect(result.current.testedChannels.has('left')).toBe(true);

      unmount();
      expect(closeSpy).toHaveBeenCalledTimes(1);

      window.AudioContext = originalAudioCtx;
    });
  });
});
