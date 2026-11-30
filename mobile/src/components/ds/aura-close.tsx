import { ImpactFeedbackStyle, impactAsync } from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';

/** The ring grows 6% and comes back in a single pulse (DS AuraClose, `cierre_light.png`). */
const PULSE_SCALE = 1.06;

type AuraCloseProps = {
  /**
   * Aura close pulses requested so far. Each increase plays one pulse with a soft vibration;
   * the sequence never asks for more than one (one close, even across several auras).
   */
  closes: number;
  /** Duration of the pulse, from the server config (600 ms). */
  pulseMs: number;
  /** Reduced motion: no pulse, the soft vibration stays (PO 23/11/2026). */
  reducedMotion: boolean;
  /** The `AuraRing` (its center is lit by the parent through `centerLit`). */
  children: ReactNode;
};

/**
 * DS AuraClose (H21, `cierre_light.png`, `animacion_cierre_aura.html`): the app's only
 * celebration. A single pulse of the ring and a soft vibration, no confetti, sparkles or sound.
 * The vibration is exclusive to this component. It only runs on the end-of-match screen (PO
 * 23/11/2026); the header `AuraCounter` updates without it.
 *
 * The close is split by responsibility: `buildMatchEndTimeline` decides when each step happens
 * (fill, hold, lit center, pulse, number jump, drain, rest) from the server's balances; the
 * `AuraRing` `motion` prop draws the fades, the draw-in and the drain; this wrapper plays the pulse
 * and the vibration. One close per balance change, even across several auras: `closes` never
 * goes past 1 and an already played close never plays again on the same mount.
 */
export function AuraClose({ closes, pulseMs, reducedMotion, children }: AuraCloseProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const played = useRef(0);

  useEffect(() => {
    if (closes <= played.current) return;
    played.current = closes;
    impactAsync(ImpactFeedbackStyle.Light).catch(() => undefined);
    if (reducedMotion) return;
    const half = pulseMs / 2;
    Animated.sequence([
      Animated.timing(scale, { toValue: PULSE_SCALE, duration: half, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: half, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, [closes, pulseMs, reducedMotion, scale]);

  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}
