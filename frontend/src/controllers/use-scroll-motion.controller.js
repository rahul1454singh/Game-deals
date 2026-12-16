/**
 * @file src/controllers/use-scroll-motion.controller.js
 * @description Lenis smooth wheel scrolling + GSAP ScrollTrigger + offscreen animation pausing for 60/120fps Storefront & Admin motion.
 * @layer Controller
 * @usedBy MainLayout, HeroSection, and all scrollable Storefront & Admin views.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useEffect } from 'react';

let pluginsRegistered = false;
let activeLenisInstance = null;

/**
 * Registers GSAP ScrollTrigger and SplitText once in real browser contexts.
 * @returns {void}
 */
function ensureGsapPlugins() {
  if (pluginsRegistered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  pluginsRegistered = true;
}

/**
 * Returns the active Lenis smooth-scroll instance when running in the browser.
 * @returns {Lenis|null} Active Lenis instance or null.
 */
export function getLenisInstance() {
  return activeLenisInstance;
}

/**
 * Determines whether GSAP/Lenis scroll animations should be skipped (SSR, jsdom unit tests, or reduced motion).
 * @returns {boolean} True when scroll motion should be disabled.
 */
export function shouldSkipScrollMotion() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '')) return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return true;
  return false;
}

/**
 * Checks if a heading can be safely split with SplitText without breaking gradient-clipped text spans or icons.
 * @param {HTMLElement} element - Heading element.
 * @returns {boolean} True when SplitText masking can be applied cleanly.
 */
export function canSplitHeadingSafely(element) {
  if (!element) return false;
  if (element.classList.contains('animated-gradient-text')) return false;
  if (element.querySelector('.animated-gradient-text, .bg-clip-text, .dt-spotlight-brand, svg')) {
    return false;
  }
  return Boolean(element.textContent?.trim());
}

/**
 * Enables buttery-smooth inertial wheel scrolling via Lenis synchronized with GSAP's rAF ticker and ScrollTrigger.
 * Automatically yields control inside dialogs, drawers, and `[data-lenis-prevent]` containers.
 * @returns {void}
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (shouldSkipScrollMotion()) return undefined;

    ensureGsapPlugins();

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      prevent: (node) =>
        Boolean(node?.closest?.('[role="dialog"], [aria-modal="true"], [data-lenis-prevent]')),
    });

    activeLenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (activeLenisInstance === lenis) {
        activeLenisInstance = null;
      }
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

/**
 * Attaches high-FPS GSAP ScrollTrigger choreography (hero entrance, masked heading reveals,
 * batched staggered cards, smooth showcase band reveals, lightweight velocity marquees, bar fills,
 * offscreen animation pausing, and pointer spotlights) inside `containerRef`.
 * @param {import('react').RefObject<HTMLElement|null>} containerRef - Scoped root container ref.
 * @param {{ routeKey?: string, watchKey?: string }} [options={}] - Re-run keys on route/tab switches.
 * @returns {void}
 */
export function useScrollMotion(containerRef, { routeKey = '', watchKey = '' } = {}) {
  useEffect(() => {
    const root = containerRef?.current;
    if (!root || shouldSkipScrollMotion()) return undefined;

    ensureGsapPlugins();

    const cleanups = [];
    let mutationFrame = null;
    let refreshTimer = null;
    let failsafeTimer = null;

    root
      .querySelectorAll('[data-scroll-done], [data-spotlight-done], [data-offscreen-bound]')
      .forEach((node) => {
        delete node.dataset.scrollDone;
        delete node.dataset.spotlightDone;
        delete node.dataset.offscreenBound;
      });

    // Pause heavy ambient CSS animations in sections outside the viewport
    const offscreenObserver =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                entry.target.classList.toggle('dt-offscreen-paused', !entry.isIntersecting);
              }
            },
            { rootMargin: '140px 0px 140px 0px', threshold: 0.01 }
          )
        : null;

    if (offscreenObserver) {
      cleanups.push(() => offscreenObserver.disconnect());
    }

    const scheduleRefresh = () => {
      if (refreshTimer !== null) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        refreshTimer = null;
        ScrollTrigger.refresh();
      }, 160);
    };

    const ctx = gsap.context(() => {
      const scanAndBindTargets = () => {
        const vh = window.innerHeight || 800;
        let boundNewTriggers = false;

        // =========================================================================
        // PHASE 1: PURE DOM READ PASS (All measurements batched BEFORE any writes)
        // Eliminates forced synchronous reflows / layout thrashing during mount.
        // =========================================================================
        const pauseTargets = offscreenObserver
          ? Array.from(
              root.querySelectorAll('[data-pause-offscreen]:not([data-offscreen-bound])')
            )
          : [];

        const heroes = Array.from(root.querySelectorAll('[data-scroll-hero]')).filter(
          (el) => el.dataset.scrollDone !== '1'
        );

        const headingEntries = Array.from(root.querySelectorAll('[data-scroll-heading]'))
          .filter((el) => el.dataset.scrollDone !== '1')
          .map((el) => ({
            el,
            alreadyVisible: el.getBoundingClientRect().top < vh * 0.94,
            canSplit: canSplitHeadingSafely(el),
          }));

        const cardEntries = Array.from(root.querySelectorAll('[data-scroll-card]'))
          .filter((el) => el.dataset.scrollDone !== '1')
          .map((el) => ({
            el,
            immediate: el.getBoundingClientRect().top < vh * 0.95,
          }));

        const bandEntries = Array.from(root.querySelectorAll('[data-scroll-band]'))
          .filter((el) => el.dataset.scrollDone !== '1')
          .map((el) => ({
            el,
            alreadyVisible: el.getBoundingClientRect().top < vh * 0.92,
          }));

        const marquees = Array.from(root.querySelectorAll('[data-scroll-marquee]')).filter(
          (el) => el.dataset.scrollDone !== '1'
        );

        const barGroupEntries = Array.from(root.querySelectorAll('[data-scroll-bars-group]'))
          .filter((el) => el.dataset.scrollDone !== '1')
          .map((group) => ({
            group,
            bars: Array.from(group.querySelectorAll('[data-scroll-bar]')),
          }))
          .filter((entry) => entry.bars.length > 0);

        const finePointer = Boolean(
          window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches
        );
        const surfaces = finePointer
          ? Array.from(root.querySelectorAll('[data-spotlight]')).filter(
              (el) => el.dataset.spotlightDone !== '1'
            )
          : [];

        // =========================================================================
        // PHASE 2: PURE DOM WRITE & SCROLLTRIGGER BINDING PASS
        // =========================================================================

        // 0. Bind offscreen animation pauser
        if (offscreenObserver) {
          for (const el of pauseTargets) {
            el.dataset.offscreenBound = '1';
            offscreenObserver.observe(el);
          }
        }

        // 1. Hero Entrance (never hide heroHeadline or LCP heroStage at opacity: 0!)
        heroes.forEach((hero) => {
          hero.dataset.scrollDone = '1';
          boundNewTriggers = true;
          const heroHeadline = hero.querySelector('[data-scroll-hero-headline]');
          const heroItems = Array.from(hero.querySelectorAll('[data-scroll-hero-item]'));
          const heroStage = hero.querySelector('[data-scroll-hero-stage]');
          const heroCopy = hero.querySelector('[data-scroll-hero-copy]');

          const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

          if (heroHeadline) {
            tl.fromTo(
              heroHeadline,
              { y: 10 },
              {
                y: 0,
                duration: 0.55,
                clearProps: 'transform',
              },
              0
            );
          }

          if (heroItems.length > 0) {
            tl.fromTo(
              heroItems,
              { y: 12 },
              {
                y: 0,
                stagger: 0.045,
                duration: 0.52,
                clearProps: 'transform',
              },
              0
            );
          }

          if (heroStage) {
            tl.fromTo(
              heroStage,
              { scale: 0.982, y: 12 },
              {
                scale: 1,
                y: 0,
                duration: 0.65,
                clearProps: 'transform',
              },
              0
            );
          }

          if (heroCopy) {
            gsap.to(heroCopy, {
              yPercent: -6,
              autoAlpha: 0.35,
              ease: 'none',
              scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.4,
              },
            });
          }
        });

        // 2. Clipped SplitText Heading Reveals (offscreen headings split asynchronously to avoid blocking FCP)
        const offscreenSplitHeadings = [];
        headingEntries.forEach(({ el: heading, alreadyVisible, canSplit }) => {
          heading.dataset.scrollDone = '1';
          boundNewTriggers = true;

          if (canSplit && !alreadyVisible) {
            offscreenSplitHeadings.push(heading);
          } else if (!alreadyVisible) {
            heading.dataset.scrollPending = '1';
            gsap.fromTo(
              heading,
              { autoAlpha: 0, y: 22 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.78,
                ease: 'power3.out',
                clearProps: 'transform,opacity,visibility',
                onComplete: () => {
                  delete heading.dataset.scrollPending;
                },
                scrollTrigger: {
                  trigger: heading,
                  start: 'top 93%',
                  once: true,
                },
              }
            );
          }
        });

        if (offscreenSplitHeadings.length > 0) {
          const splitFrame = requestAnimationFrame(() => {
            offscreenSplitHeadings.forEach((heading) => {
              SplitText.create(heading, {
                type: 'lines,words',
                mask: 'lines',
                linesClass: 'dt-split-line',
                onSplit: (split) =>
                  gsap.from(split.words, {
                    yPercent: 112,
                    stagger: 0.035,
                    duration: 0.82,
                    ease: 'power4.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                      trigger: heading,
                      start: 'top 93%',
                      once: true,
                    },
                  }),
              });
            });
            scheduleRefresh();
          });
          cleanups.push(() => cancelAnimationFrame(splitFrame));
        }

        // 3. Batched Staggered Cards & Rows
        if (cardEntries.length > 0) {
          boundNewTriggers = true;
          const immediateCards = [];
          const scrollCards = [];

          cardEntries.forEach(({ el, immediate }) => {
            el.dataset.scrollDone = '1';
            if (immediate) {
              immediateCards.push(el);
            } else {
              el.dataset.scrollPending = '1';
              scrollCards.push(el);
            }
          });

          if (immediateCards.length > 0) {
            gsap.fromTo(
              immediateCards,
              { y: 12 },
              {
                y: 0,
                stagger: 0.04,
                duration: 0.52,
                ease: 'power3.out',
                overwrite: true,
                clearProps: 'transform',
              }
            );
          }

          if (scrollCards.length > 0) {
            gsap.set(scrollCards, { autoAlpha: 0, y: 30, scale: 0.985 });
            ScrollTrigger.batch(scrollCards, {
              start: 'top 95%',
              once: true,
              onEnter: (batch) =>
                gsap.to(batch, {
                  autoAlpha: 1,
                  y: 0,
                  scale: 1,
                  stagger: 0.055,
                  duration: 0.72,
                  ease: 'power3.out',
                  overwrite: true,
                  clearProps: 'transform,opacity,visibility',
                  onComplete: () => {
                    batch.forEach((item) => {
                      delete item.dataset.scrollPending;
                    });
                  },
                }),
            });
          }
        }

        // 4. Showcase Bands
        bandEntries.forEach(({ el: band, alreadyVisible }) => {
          band.dataset.scrollDone = '1';
          if (alreadyVisible) return;
          boundNewTriggers = true;
          band.dataset.scrollPending = '1';
          gsap.fromTo(
            band,
            { autoAlpha: 0, y: 30, scale: 0.985 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility',
              onComplete: () => {
                delete band.dataset.scrollPending;
              },
              scrollTrigger: {
                trigger: band,
                start: 'top 94%',
                once: true,
              },
            }
          );
        });

        // 5. Lightweight Scroll-Velocity Marquee Boost
        marquees.forEach((container) => {
          container.dataset.scrollDone = '1';
          boundNewTriggers = true;
          const tracks = Array.from(container.querySelectorAll('.dt-marquee-track'));
          if (tracks.length === 0) return;

          let cachedAnimations = null;
          let decayTimer = null;
          let lastAppliedRate = 1;

          const setRate = (nextRate) => {
            if (Math.abs(nextRate - lastAppliedRate) < 0.08) return;
            lastAppliedRate = nextRate;
            if (!cachedAnimations) {
              cachedAnimations = tracks.flatMap((t) =>
                typeof t.getAnimations === 'function' ? t.getAnimations() : []
              );
            }
            for (const anim of cachedAnimations) {
              anim.playbackRate = nextRate;
            }
          };

          ScrollTrigger.create({
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              const boost = Math.min(2.8, 1 + Math.abs(self.getVelocity()) / 700);
              setRate(boost);
              if (decayTimer !== null) clearTimeout(decayTimer);
              decayTimer = setTimeout(() => {
                decayTimer = null;
                setRate(1);
              }, 140);
            },
          });

          cleanups.push(() => {
            if (decayTimer !== null) clearTimeout(decayTimer);
          });
        });

        // 6. Animated Progress / Bar Diagram Fills
        barGroupEntries.forEach(({ group, bars }) => {
          group.dataset.scrollDone = '1';
          boundNewTriggers = true;
          gsap.fromTo(
            bars,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: 'left center',
              stagger: 0.04,
              duration: 0.78,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: group,
                start: 'top 95%',
                once: true,
              },
            }
          );
        });

        // 7. Desktop Pointer Spotlight Glow
        surfaces.forEach((surface) => {
          surface.dataset.spotlightDone = '1';
          const handlePointerMove = (event) => {
            const rect = surface.getBoundingClientRect();
            surface.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
            surface.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
          };
          surface.addEventListener('pointermove', handlePointerMove, { passive: true });
          cleanups.push(() => surface.removeEventListener('pointermove', handlePointerMove));
        });

        if (boundNewTriggers) {
          scheduleRefresh();
        }
      };

      scanAndBindTargets();

      // Only scan newly added nodes when child elements are inserted inside <main>
      const mainEl = root.querySelector('main') || root;
      if (typeof MutationObserver === 'function') {
        const observer = new MutationObserver((mutations) => {
          const hasAddedElements = mutations.some((m) =>
            Array.from(m.addedNodes).some((n) => n.nodeType === 1)
          );
          if (!hasAddedElements || mutationFrame !== null) return;
          mutationFrame = requestAnimationFrame(() => {
            mutationFrame = null;
            scanAndBindTargets();
          });
        });
        observer.observe(mainEl, { childList: true, subtree: true });
        cleanups.push(() => observer.disconnect());
      }

      // Batched failsafe so no pending element stays invisible after rapid scroll/resize jumps
      failsafeTimer = setTimeout(() => {
        const vh = window.innerHeight || 800;
        const pendingNodes = Array.from(root.querySelectorAll('[data-scroll-pending="1"]'));
        if (pendingNodes.length === 0) return;

        // Batch reads before writes
        const toReveal = pendingNodes.filter(
          (el) => el.getBoundingClientRect().top < vh * 1.05 && getComputedStyle(el).opacity === '0'
        );

        toReveal.forEach((el) => {
          delete el.dataset.scrollPending;
          gsap.to(el, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          });
        });
      }, 1100);
    }, root);

    return () => {
      if (mutationFrame !== null) cancelAnimationFrame(mutationFrame);
      if (refreshTimer !== null) clearTimeout(refreshTimer);
      if (failsafeTimer !== null) clearTimeout(failsafeTimer);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [containerRef, routeKey, watchKey]);
}
