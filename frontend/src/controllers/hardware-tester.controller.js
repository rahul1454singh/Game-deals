/**
 * @file src/controllers/hardware-tester.controller.js
 * @description Controllers encapsulating Test Gear hardware diagnostics for ANSI Keyboard (event.code), Pointer-Trail Mouse (canvas + Hz + 5 buttons), Gamepad API Controller, and Stereo Speaker Audio (StereoPannerNode + AnalyserNode).
 * @layer Controller
 * @usedBy HardwareTesterPage, KeyboardTesterView, MouseTesterView, ControllerTesterView, and AudioTesterView.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { KEYBOARD_PREVENT_DEFAULT_CODES } from '../constants/keyboard-layout.constant.js';

export const TESTER_TABS = Object.freeze([
  { id: 'keyboard', label: 'Keyboard' },
  { id: 'mouse', label: 'Mouse' },
  { id: 'controller', label: 'Controller' },
  { id: 'audio', label: 'Audio' },
]);

const TRAIL_TTL_MS = 1350;
const SAFE_MAX_GAIN = 0.28;
const TONE_DURATION_MS = 6000;

/**
 * Checks whether the OS prefers reduced motion.
 * @returns {boolean} True when reduced motion is enabled.
 */
function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Synchronizes active tester tab with the `?tab=` URL query parameter.
 * @returns {{ activeTab: string, setActiveTab: (tabId: string) => void }} Tab state and setter.
 */
export function useTesterTabController() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'keyboard';
  const activeTab = TESTER_TABS.some((t) => t.id === rawTab) ? rawTab : 'keyboard';

  const setActiveTab = useCallback(
    (tabId) => {
      setSearchParams({ tab: tabId }, { replace: true });
    },
    [setSearchParams]
  );

  return { activeTab, setActiveTab };
}

/**
 * Determines whether keydown default browser behavior should be prevented while the Keyboard Tester stage is focused.
 * Never blocks browser/system shortcuts (Ctrl, Meta, or Alt key combinations such as Ctrl+W, Ctrl+T, Alt+F4).
 * @param {Pick<KeyboardEvent, 'code'|'ctrlKey'|'metaKey'|'altKey'>} event - Keyboard event snapshot.
 * @param {boolean} isFocused - Whether the tester stage currently owns focus.
 * @returns {boolean} True when default page scroll/navigation side effects should be prevented.
 */
export function shouldPreventKeyboardDefault(event, isFocused) {
  if (!isFocused || !event) return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  return KEYBOARD_PREVENT_DEFAULT_CODES.has(event.code);
}

/**
 * Tracks physical ANSI keyboard events (`event.code`), focus/blur safety, modifier lock LEDs, and persistent tested keys.
 * Preserves tested progress across tab switches; clears pressed keys immediately on window/stage blur or tab switch.
 * @param {boolean} isActive - Whether the Keyboard tab is currently visible.
 * @returns {object} Keyboard diagnostic state, ref, and focus/reset/stop handlers.
 */
export function useKeyboardTesterController(isActive) {
  const [activeKeys, setActiveKeys] = useState(() => new Set());
  const [testedKeys, setTestedKeys] = useState(() => new Set());
  const [lastEvent, setLastEvent] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const [hasBlurred, setHasBlurred] = useState(false);
  const [lockStates, setLockStates] = useState({ caps: false, num: false, scroll: false });
  const stageRef = useRef(null);

  const clearPressedKeys = useCallback(() => {
    setActiveKeys((prev) => (prev.size === 0 ? prev : new Set()));
  }, []);

  // Release any held keys when leaving the Keyboard tab or when the browser window loses focus
  useEffect(() => {
    if (!isActive) {
      setIsFocused(false);
      clearPressedKeys();
      return undefined;
    }

    const handleWindowBlur = () => {
      setIsFocused((wasFocused) => {
        if (wasFocused) setHasBlurred(true);
        return false;
      });
      clearPressedKeys();
    };

    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isActive, clearPressedKeys]);

  const updateLocksFromEvent = useCallback((event) => {
    if (typeof event.getModifierState !== 'function') return;
    setLockStates({
      caps: Boolean(event.getModifierState('CapsLock')),
      num: Boolean(event.getModifierState('NumLock')),
      scroll: Boolean(event.getModifierState('ScrollLock')),
    });
  }, []);

  const handleStageFocus = useCallback(() => {
    if (!isActive) return;
    setIsFocused(true);
    setHasBlurred(false);
  }, [isActive]);

  const handleStageBlur = useCallback(() => {
    setIsFocused(false);
    setHasBlurred(true);
    clearPressedKeys();
  }, [clearPressedKeys]);

  const focusStage = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.focus();
    }
    setIsFocused(true);
    setHasBlurred(false);
  }, []);

  const stopTesting = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.blur();
    }
    setIsFocused(false);
    setHasBlurred(true);
    clearPressedKeys();
  }, [clearPressedKeys]);

  const handleKeyDown = useCallback(
    (event) => {
      if (!isActive || !isFocused) return;
      if (shouldPreventKeyboardDefault(event, isFocused)) {
        event.preventDefault();
      }

      updateLocksFromEvent(event);
      setLastEvent({
        code: event.code,
        key: event.key === ' ' ? 'Space' : event.key || event.code,
      });

      setActiveKeys((prev) => {
        if (prev.has(event.code)) return prev;
        const next = new Set(prev);
        next.add(event.code);
        return next;
      });

      setTestedKeys((prev) => {
        if (prev.has(event.code)) return prev;
        const next = new Set(prev);
        next.add(event.code);
        return next;
      });
    },
    [isActive, isFocused, updateLocksFromEvent]
  );

  const handleKeyUp = useCallback(
    (event) => {
      if (!isActive || !isFocused) return;
      if (shouldPreventKeyboardDefault(event, isFocused)) {
        event.preventDefault();
      }
      updateLocksFromEvent(event);

      // Some platforms only emit PrintScreen on keyup; record it cleanly if untested
      setTestedKeys((prev) => {
        if (prev.has(event.code)) return prev;
        const next = new Set(prev);
        next.add(event.code);
        return next;
      });

      setActiveKeys((prev) => {
        if (!prev.has(event.code)) return prev;
        const next = new Set(prev);
        next.delete(event.code);
        return next;
      });
    },
    [isActive, isFocused, updateLocksFromEvent]
  );

  const resetKeyboardTest = useCallback(() => {
    setActiveKeys(new Set());
    setTestedKeys(new Set());
    setLastEvent(null);
  }, []);

  return {
    stageRef,
    activeKeys,
    testedKeys,
    lastEvent,
    isFocused,
    hasBlurred,
    lockStates,
    focusStage,
    stopTesting,
    resetKeyboardTest,
    handleStageFocus,
    handleStageBlur,
    handleKeyDown,
    handleKeyUp,
  };
}

/**
 * Estimates rolling polling rate (Hz) from consecutive pointer move event timestamps.
 * @param {number[]} samplesRefArray - Mutable ring buffer of recent inter-event delta ms.
 * @param {number} deltaMs - Elapsed ms since prior pointer move.
 * @returns {number|null} Rounded Hz estimate or null when delta is outside active sweep bounds.
 */
export function computeRollingPollingHz(samplesRefArray, deltaMs) {
  if (!(deltaMs > 0.1 && deltaMs < 100)) return null;
  samplesRefArray.push(deltaMs);
  if (samplesRefArray.length > 25) samplesRefArray.shift();
  const avgDelta = samplesRefArray.reduce((sum, v) => sum + v, 0) / samplesRefArray.length;
  return Math.round(1000 / avgDelta);
}

/**
 * Manages interactive Mouse diagnostics: 5-button states, wheel direction pulse, Hz polling estimator,
 * and DPI-aware `<canvas>` quadratic-smoothed fading pointer trail.
 * @param {boolean} isActive - Whether Mouse tab is currently visible.
 * @returns {object} Mouse state, canvas ref, and pointer/wheel/clear/reset handlers.
 */
export function useMouseTesterController(isActive = true) {
  const [pressedButtons, setPressedButtons] = useState(() => new Set());
  const [testedButtons, setTestedButtons] = useState(() => new Set());
  const [clickCounts, setClickCounts] = useState({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 });
  const [scrollCount, setScrollCount] = useState({ up: 0, down: 0 });
  const [wheelDir, setWheelDir] = useState(null);
  const [pollingRateHz, setPollingRateHz] = useState(0);
  const [peakPollingHz, setPeakPollingHz] = useState(0);
  const [pointerCoords, setPointerCoords] = useState({ x: 0, y: 0 });

  const canvasRef = useRef(null);
  const trailPointsRef = useRef([]);
  const trailRafRef = useRef(null);
  const coordsRafRef = useRef(null);
  const pendingCoordsRef = useRef(null);
  const isTouchDrawingRef = useRef(false);
  const lastMoveTimestampRef = useRef(0);
  const intervalSamplesRef = useRef([]);
  const wheelTimerRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    sizeRef.current = { width: rect.width, height: rect.height, dpr };
    const nextW = Math.round(rect.width * dpr);
    const nextH = Math.round(rect.height * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
  }, []);

  const drawCanvasFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const { width, height, dpr } = sizeRef.current;
    if (width <= 0 || height <= 0) return false;

    const now = performance.now();
    const reduced = prefersReducedMotion();
    const pts = trailPointsRef.current;

    if (!reduced) {
      while (pts.length > 0 && now - pts[0].t > TRAIL_TTL_MS) {
        pts.shift();
      }
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (pts.length === 1) {
      const p = pts[0];
      const alpha = reduced ? 0.85 : Math.max(0, 1 - (now - p.t) / TRAIL_TTL_MS);
      ctx.fillStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (pts.length >= 2) {
      if (reduced) {
        const last = pts[pts.length - 1];
        ctx.fillStyle = 'rgba(124, 92, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return false;
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i += 1) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const ageRatio = Math.max(0, 1 - (now - p1.t) / TRAIL_TTL_MS);
        const progress = i / pts.length;
        const alpha = ageRatio * (0.18 + progress * 0.77);

        const grad = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        grad.addColorStop(0, `rgba(124, 92, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(34, 211, 238, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 122, 69, ${alpha.toFixed(3)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2 + progress * 3.5;
        ctx.beginPath();

        if (i === 1) {
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
        } else {
          const prevMidX = (pts[i - 2].x + p0.x) / 2;
          const prevMidY = (pts[i - 2].y + p0.y) / 2;
          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
        }
        ctx.stroke();
      }

      const tip = pts[pts.length - 1];
      const tipAlpha = Math.max(0, 1 - (now - tip.t) / TRAIL_TTL_MS);
      if (tipAlpha > 0.05) {
        ctx.fillStyle = `rgba(34, 211, 238, ${(tipAlpha * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    return pts.length > 0;
  }, []);

  const ensureTrailLoop = useCallback(() => {
    if (trailRafRef.current !== null || !isActive) return;

    const tick = () => {
      const keepGoing = drawCanvasFrame();
      if (keepGoing && isActive && !prefersReducedMotion()) {
        trailRafRef.current = requestAnimationFrame(tick);
      } else {
        trailRafRef.current = null;
      }
    };

    trailRafRef.current = requestAnimationFrame(tick);
  }, [isActive, drawCanvasFrame]);

  // Keep canvas DPR sized and pause rAF cleanly when switching tabs or unmounting
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    if (isActive) {
      resizeCanvas();
      if (trailPointsRef.current.length > 0) {
        ensureTrailLoop();
      }
    } else {
      if (trailRafRef.current !== null) {
        cancelAnimationFrame(trailRafRef.current);
        trailRafRef.current = null;
      }
      isTouchDrawingRef.current = false;
      setPressedButtons(new Set());
    }

    let observer = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => resizeCanvas());
      observer.observe(canvas);
    }

    const handleTouchMoveGuard = (e) => {
      // Prevent page scrolling strictly while a finger/pen stroke is active inside the capture pad
      if (isTouchDrawingRef.current) {
        e.preventDefault();
      }
    };
    canvas.addEventListener('touchmove', handleTouchMoveGuard, { passive: false });

    return () => {
      if (observer) observer.disconnect();
      canvas.removeEventListener('touchmove', handleTouchMoveGuard);
      if (trailRafRef.current !== null) {
        cancelAnimationFrame(trailRafRef.current);
        trailRafRef.current = null;
      }
    };
  }, [isActive, resizeCanvas, ensureTrailLoop]);

  useEffect(
    () => () => {
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (coordsRafRef.current !== null) cancelAnimationFrame(coordsRafRef.current);
    },
    []
  );

  const pushCanvasPoint = useCallback(
    (clientX, clientY) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

      pendingCoordsRef.current = { x: Math.round(x), y: Math.round(y) };
      if (coordsRafRef.current === null) {
        coordsRafRef.current = requestAnimationFrame(() => {
          coordsRafRef.current = null;
          if (pendingCoordsRef.current) {
            setPointerCoords(pendingCoordsRef.current);
          }
        });
      }

      if (prefersReducedMotion()) {
        trailPointsRef.current = [{ x, y, t: performance.now() }];
        resizeCanvas();
        drawCanvasFrame();
        return;
      }

      const pts = trailPointsRef.current;
      pts.push({ x, y, t: performance.now() });
      if (pts.length > 140) pts.shift();
      resizeCanvas();
      ensureTrailLoop();
    },
    [resizeCanvas, drawCanvasFrame, ensureTrailLoop]
  );

  const handlePointerDown = useCallback(
    (event) => {
      if (event.button === 1 || event.button === 2 || event.button === 3 || event.button === 4) {
        event.preventDefault();
      }
      if (event.pointerType === 'touch' || event.pointerType === 'pen') {
        isTouchDrawingRef.current = true;
      }

      const btn = typeof event.button === 'number' ? event.button : 0;
      setPressedButtons((prev) => {
        const next = new Set(prev);
        next.add(btn);
        return next;
      });
      setTestedButtons((prev) => {
        const next = new Set(prev);
        next.add(btn);
        return next;
      });
      setClickCounts((prev) => ({
        ...prev,
        [btn]: (prev[btn] || 0) + 1,
      }));

      pushCanvasPoint(event.clientX, event.clientY);
    },
    [pushCanvasPoint]
  );

  const handlePointerUp = useCallback((event) => {
    isTouchDrawingRef.current = false;
    const btn = typeof event.button === 'number' ? event.button : 0;
    setPressedButtons((prev) => {
      if (!prev.has(btn)) return prev;
      const next = new Set(prev);
      next.delete(btn);
      return next;
    });
  }, []);

  const handlePointerCancel = useCallback(() => {
    isTouchDrawingRef.current = false;
    setPressedButtons(new Set());
  }, []);

  const handleWheel = useCallback((event) => {
    event.preventDefault();
    const dir = event.deltaY < 0 ? 'up' : event.deltaY > 0 ? 'down' : null;
    if (!dir) return;

    setScrollCount((prev) => ({ ...prev, [dir]: prev[dir] + 1 }));
    setWheelDir(dir);
    if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = setTimeout(() => setWheelDir(null), 320);
  }, []);

  const handlePointerMove = useCallback(
    (event) => {
      if (event.pointerType === 'touch' && !isTouchDrawingRef.current) {
        return;
      }

      const now = event.timeStamp || performance.now();
      if (lastMoveTimestampRef.current > 0) {
        const estimatedHz = computeRollingPollingHz(
          intervalSamplesRef.current,
          now - lastMoveTimestampRef.current
        );
        if (estimatedHz !== null) {
          setPollingRateHz(estimatedHz);
          setPeakPollingHz((prev) => Math.max(prev, estimatedHz));
        }
      }
      lastMoveTimestampRef.current = now;

      pushCanvasPoint(event.clientX, event.clientY);
    },
    [pushCanvasPoint]
  );

  const clearCanvasTrail = useCallback(() => {
    trailPointsRef.current = [];
    if (trailRafRef.current !== null) {
      cancelAnimationFrame(trailRafRef.current);
      trailRafRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const resetMouseTest = useCallback(() => {
    clearCanvasTrail();
    setPressedButtons(new Set());
    setTestedButtons(new Set());
    setClickCounts({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 });
    setScrollCount({ up: 0, down: 0 });
    setWheelDir(null);
    setPollingRateHz(0);
    setPeakPollingHz(0);
    setPointerCoords({ x: 0, y: 0 });
    intervalSamplesRef.current = [];
    lastMoveTimestampRef.current = 0;
  }, [clearCanvasTrail]);

  return {
    canvasRef,
    pressedButtons,
    testedButtons,
    clickCounts,
    scrollCount,
    wheelDir,
    pollingRateHz,
    peakPollingHz,
    pointerCoords,
    handlePointerDown,
    handlePointerUp,
    handlePointerCancel,
    handleWheel,
    handlePointerMove,
    clearCanvasTrail,
    resetMouseTest,
  };
}

/**
 * Polls the browser Gamepad API via requestAnimationFrame when Controller tab is active.
 * @param {boolean} isActive - Whether Controller tab is currently visible.
 * @returns {{ gamepad: { id: string, buttons: Array<{ pressed: boolean, value: number }>, axes: number[] }|null }} Live gamepad snapshot.
 */
export function useControllerTesterController(isActive) {
  const [gamepad, setGamepad] = useState(null);

  useEffect(() => {
    if (!isActive || typeof navigator === 'undefined' || !navigator.getGamepads) {
      return undefined;
    }

    let rafId = null;

    const poll = () => {
      const pads = navigator.getGamepads();
      const connected = Array.from(pads || []).find(Boolean) || null;
      if (connected) {
        setGamepad({
          id: connected.id,
          buttons: connected.buttons.map((b) => ({ pressed: b.pressed, value: b.value })),
          axes: Array.from(connected.axes),
        });
      } else {
        setGamepad(null);
      }
      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isActive]);

  return { gamepad };
}

/**
 * Converts a UI volume percentage (0..100) into a safe capped Web Audio gain scalar.
 * @param {number} percent - User slider percentage (0..100).
 * @returns {number} Safe gain level capped at `SAFE_MAX_GAIN`.
 */
export function mapVolumePercentToSafeGain(percent) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  return Number(((clamped / 100) * SAFE_MAX_GAIN).toFixed(4));
}

/**
 * Plays Left, Right, or Center stereo test tones via `StereoPannerNode` and drives a live
 * `AnalyserNode` `<canvas>` waveform/spectrum visualizer. Safely creates `AudioContext` on user click,
 * enforces volume ceiling, and releases all audio & animation resources on stop or unmount.
 * @param {boolean} isActive - Whether Audio tab is currently visible.
 * @returns {object} Audio channel state, safe volume controls, canvas ref, and playback triggers.
 */
export function useAudioTesterController(isActive = true) {
  const [activeChannel, setActiveChannel] = useState(null);
  const [testedChannels, setTestedChannels] = useState(() => new Set());
  const [volume, setVolumeState] = useState(30);
  const [audioError, setAudioError] = useState('');

  const waveformCanvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const activeNodesRef = useRef(null);
  const stopTimeoutRef = useRef(null);
  const vizRafRef = useRef(null);
  const volumeRef = useRef(30);

  const clearWaveformCanvas = useCallback(() => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width || canvas.width, rect.height || canvas.height);
      ctx.restore();
    }
  }, []);

  const stopWaveformLoop = useCallback(() => {
    if (vizRafRef.current !== null) {
      cancelAnimationFrame(vizRafRef.current);
      vizRafRef.current = null;
    }
    clearWaveformCanvas();
  }, [clearWaveformCanvas]);

  const stopTone = useCallback(() => {
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    stopWaveformLoop();
    if (activeNodesRef.current) {
      try {
        activeNodesRef.current.oscillator.stop();
        activeNodesRef.current.oscillator.disconnect();
        activeNodesRef.current.gainNode.disconnect();
        activeNodesRef.current.panner.disconnect();
        activeNodesRef.current.analyser.disconnect();
      } catch {
        // Nodes already stopped or disconnected
      }
      activeNodesRef.current = null;
    }
    setActiveChannel(null);
  }, [stopWaveformLoop]);

  const startWaveformVisualizer = useCallback((analyser) => {
    const canvas = waveformCanvasRef.current;
    if (!canvas || !analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const freqData = new Uint8Array(bufferLength);
    const waveData = new Uint8Array(bufferLength);

    const drawStaticOrFrame = () => {
      const targetCanvas = waveformCanvasRef.current;
      if (!targetCanvas) return;
      const rect = targetCanvas.getBoundingClientRect();
      const width = rect.width || 320;
      const height = rect.height || 96;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.round(width * dpr);
      const nextH = Math.round(height * dpr);
      if (targetCanvas.width !== nextW || targetCanvas.height !== nextH) {
        targetCanvas.width = nextW;
        targetCanvas.height = nextH;
      }

      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(waveData);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle live frequency spectrum bars along bottom
      const barCount = 28;
      const barStep = Math.max(1, Math.floor(bufferLength / barCount));
      const barWidth = width / barCount;
      for (let i = 0; i < barCount; i += 1) {
        const val = freqData[i * barStep] / 255;
        const barH = Math.max(3, val * height * 0.55);
        ctx.fillStyle = `rgba(124, 92, 255, ${(0.18 + val * 0.45).toFixed(3)})`;
        ctx.fillRect(i * barWidth + 2, height - barH, Math.max(2, barWidth - 4), barH);
      }

      // Smooth glowing live waveform line driven by AnalyserNode time domain bytes
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#7C5CFF');
      grad.addColorStop(0.5, '#22D3EE');
      grad.addColorStop(1, '#FF7A45');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i += 1) {
        const v = waveData[i] / 128.0;
        const y = (v * height) / 2;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.restore();

      if (!prefersReducedMotion() && activeNodesRef.current) {
        vizRafRef.current = requestAnimationFrame(drawStaticOrFrame);
      }
    };

    if (prefersReducedMotion()) {
      drawStaticOrFrame();
    } else {
      vizRafRef.current = requestAnimationFrame(drawStaticOrFrame);
    }
  }, []);

  const setVolume = useCallback((nextPercent) => {
    const clamped = Math.max(0, Math.min(100, Number(nextPercent) || 0));
    volumeRef.current = clamped;
    setVolumeState(clamped);

    const nodes = activeNodesRef.current;
    const ctx = audioContextRef.current;
    if (nodes && ctx) {
      const targetGain = Math.max(0.0001, mapVolumePercentToSafeGain(clamped));
      nodes.gainNode.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.02);
    }
  }, []);

  const playStereoTone = useCallback(
    async (channel) => {
      if (activeChannel === channel) {
        stopTone();
        return;
      }

      stopTone();
      setAudioError('');

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          setAudioError('Web Audio API is not supported in this browser.');
          return;
        }

        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
          audioContextRef.current = new AudioCtx();
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const panner =
          typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.82;

        // Distinct pleasant tones distinguish Left (440 Hz), Center (480 Hz), and Right (523.25 Hz)
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(
          channel === 'left' ? 440 : channel === 'right' ? 523.25 : 480,
          ctx.currentTime
        );

        const panValue = channel === 'left' ? -1 : channel === 'right' ? 1 : 0;
        if (panner) {
          panner.pan.setValueAtTime(panValue, ctx.currentTime);
        }

        const targetGain = Math.max(0.001, mapVolumePercentToSafeGain(volumeRef.current));
        gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 0.05);

        oscillator.connect(gainNode);
        if (panner) {
          gainNode.connect(panner);
          panner.connect(analyser);
        } else {
          gainNode.connect(analyser);
        }
        analyser.connect(ctx.destination);

        oscillator.start();

        activeNodesRef.current = {
          oscillator,
          gainNode,
          panner: panner || gainNode,
          analyser,
        };
        setActiveChannel(channel);
        setTestedChannels((prev) => {
          const next = new Set(prev);
          next.add(channel);
          return next;
        });

        startWaveformVisualizer(analyser);

        stopTimeoutRef.current = setTimeout(() => {
          stopTone();
        }, TONE_DURATION_MS);
      } catch {
        setAudioError('Could not initialize Web Audio playback in this browser.');
        stopTone();
      }
    },
    [activeChannel, stopTone, startWaveformVisualizer]
  );

  // Stop active playback when leaving the Audio tab while keeping testedChannels & volume state
  useEffect(() => {
    if (!isActive && activeChannel !== null) {
      stopTone();
    }
  }, [isActive, activeChannel, stopTone]);

  // Release Web Audio resources completely when component unmounts
  useEffect(
    () => () => {
      stopTone();
      const ctx = audioContextRef.current;
      if (ctx && typeof ctx.close === 'function' && ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
      audioContextRef.current = null;
    },
    [stopTone]
  );

  return {
    activeChannel,
    testedChannels,
    volume,
    setVolume,
    playStereoTone,
    stopTone,
    audioError,
    waveformCanvasRef,
  };
}

/**
 * Appends a transient `.dt-ripple` span at the pointerdown position and removes it on `animationend`.
 * @param {import('react').PointerEvent<HTMLElement>} event - Pointer down event on a `relative overflow-hidden` tester container.
 * @returns {void}
 */
export function triggerRippleOnPointerDown(event) {
  const container = event.currentTarget;
  if (!container || typeof document === 'undefined') return;

  const rect = container.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'dt-ripple';
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;

  const cleanup = () => {
    ripple.remove();
  };

  ripple.addEventListener('animationend', cleanup, { once: true });
  container.appendChild(ripple);
  // Safety fallback if the container unmounts or hides before animationend fires
  setTimeout(cleanup, 600);
}
