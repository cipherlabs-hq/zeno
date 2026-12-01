/**
 * Shared motion configuration and constants
 */

import { tokens } from '@usezeno/tokens';

const { duration, easing } = tokens.motion;

/**
 * Motion duration options mapped to design tokens
 */
export type MotionDuration = 0 | 100 | 160 | 240 | 320 | 480 | 700;

/**
 * Motion easing options mapped to design tokens
 */
export type MotionEasing =
  | 'out'
  | 'out-strong'
  | 'in'
  | 'in-out'
  | 'sheet'
  | 'celebrate'
  | 'linear'
  | 'ease'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out';

/**
 * Motion animation options
 */
export interface MotionOptions {
  /** Animation duration in milliseconds */
  duration?: MotionDuration;
  /** Animation easing curve */
  easing?: MotionEasing;
  /** Custom delay before animation starts */
  delay?: number;
}

/**
 * Motion duration mapping using design tokens
 */
export const MOTION_DURATIONS: Record<MotionDuration, string> = {
  0: duration.instant,
  100: duration.xs,
  160: duration.sm,
  240: duration.md,
  320: duration.lg,
  480: duration.xl,
  700: duration['2xl'],
};

/**
 * Motion easing mapping using design tokens
 */
export const MOTION_EASING: Record<MotionEasing, string> = {
  out: easing.out,
  'out-strong': easing.outStrong,
  in: easing.in,
  'in-out': easing.inOut,
  sheet: easing.sheet,
  celebrate: easing.celebrate,
  linear: easing.linear,
  ease: easing.ease,
  'ease-in': easing.easeIn,
  'ease-out': easing.easeOut,
  'ease-in-out': easing.easeInOut,
};

/**
 * Default motion configurations for enter animations
 */
export const DEFAULT_ENTER_CONFIG: Required<MotionOptions> = {
  duration: 240,
  easing: 'out-strong',
  delay: 0,
};

/**
 * Default motion configurations for exit animations
 */
export const DEFAULT_EXIT_CONFIG: Required<MotionOptions> = {
  duration: 160,
  easing: 'in',
  delay: 0,
};

/**
 * Default motion configurations for general transitions
 */
export const DEFAULT_TRANSITION_CONFIG: Required<MotionOptions> = {
  duration: 160,
  easing: 'out',
  delay: 0,
};

/**
 * Get duration value from motion constants
 */
export function getDuration(duration: MotionDuration): string {
  return MOTION_DURATIONS[duration];
}

/**
 * Get easing value from motion constants
 */
export function getEasing(easing: MotionEasing): string {
  return MOTION_EASING[easing];
}

/**
 * Build CSS transition string from motion options
 */
export function buildTransition(options: MotionOptions): string {
  const config = { ...DEFAULT_TRANSITION_CONFIG, ...options };
  return `all ${getDuration(config.duration)} ${getEasing(config.easing)} ${config.delay}ms`;
}

/**
 * Parse duration value to number (for setTimeout usage)
 */
export function parseDuration(duration: MotionDuration): number {
  return parseInt(getDuration(duration).replace('ms', ''), 10);
}
