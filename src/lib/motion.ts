import { Platform } from 'react-native';
import { Easing, FadeIn, FadeInUp, FadeOut, SharedValue, withDelay, withTiming } from 'react-native-reanimated';

// Web can only run Reanimated's built-in transitions, so the browser preview uses close equivalents.
const WEB = Platform.OS === 'web';

// Curves tuned to feel like Apple's UI: fast start, long soft landing.
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_SUCK = Easing.bezier(0.65, 0, 1, 0.45);
export const EASE_BURST = Easing.bezier(0.25, 0.46, 0.45, 0.94);

export const SPRING = {
  standard: { damping: 20, stiffness: 220, mass: 1 },
  snappy: { damping: 18, stiffness: 320, mass: 0.8 },
  gentle: { damping: 24, stiffness: 140, mass: 1 },
};

/** Rise-and-fade used to stagger the elements of a screen in. */
export function rise(delay = 0, dy = 18, duration = 560) {
  if (WEB) return FadeInUp.duration(duration).delay(delay).easing(EASE_OUT);
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: dy }] },
      animations: {
        opacity: withDelay(delay, withTiming(1, { duration: duration - 140, easing: EASE_OUT })),
        transform: [{ translateY: withDelay(delay, withTiming(0, { duration, easing: EASE_OUT })) }],
      },
    };
  };
}

/** Push transition between steps. Direction is read at run time so Back reverses it. */
export function slideIn(dir: SharedValue<number>) {
  if (WEB) return FadeIn.duration(400).easing(EASE_OUT);
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateX: dir.value * 40 }] },
      animations: {
        opacity: withTiming(1, { duration: 360, easing: EASE_OUT }),
        transform: [{ translateX: withTiming(0, { duration: 540, easing: EASE_OUT }) }],
      },
    };
  };
}

export function slideOut(dir: SharedValue<number>) {
  if (WEB) return FadeOut.duration(220);
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 1, transform: [{ translateX: 0 }] },
      animations: {
        opacity: withTiming(0, { duration: 200, easing: EASE_IN_OUT }),
        transform: [{ translateX: withTiming(-dir.value * 40, { duration: 280, easing: EASE_IN_OUT }) }],
      },
    };
  };
}

/** The first step after the intro: it opens out of the doorway instead of sliding in. */
export function emerge() {
  if (WEB) return FadeIn.duration(600).delay(120).easing(EASE_OUT);
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ scale: 0.9 }] },
      animations: {
        opacity: withDelay(120, withTiming(1, { duration: 520, easing: EASE_OUT })),
        transform: [{ scale: withDelay(120, withTiming(1, { duration: 760, easing: EASE_OUT })) }],
      },
    };
  };
}

/** Lighter entrance for tab screens: the navigator already crossfades, so keep this short and small. */
export function tabRise(delay = 0) {
  return rise(delay, 10, 380);
}
