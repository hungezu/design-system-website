import { useLayoutEffect, useRef, useState } from 'react'

/** Keep only the visual exit mounted. Reopening cancels stale completion; without
 * browser animations (including reduced motion), removal remains immediate. */
export function useMotionPresence(open: boolean) {
  const [present, setPresent] = useState(open)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (open) { setPresent(true); return }
    const node = ref.current
    if (!node || typeof node.getAnimations !== 'function') { setPresent(false); return }
    // Flush the data-exiting style before querying the actual CSS animation.
    getComputedStyle(node).animationName
    const animations = node.getAnimations().filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
    if (!animations.length) { setPresent(false); return }
    let cancelled = false
    const finish = () => { if (!cancelled) setPresent(false) }
    const duration = Math.max(...animations.map(animation => Number(animation.effect?.getComputedTiming().endTime) || 0))
    const timeout = setTimeout(finish, Math.min(Math.max(duration + 64, 64), 2000))
    Promise.allSettled(animations.map(animation => animation.finished)).then(finish)
    return () => { cancelled = true; clearTimeout(timeout) }
  }, [open, present])
  return { present, exiting: present && !open, ref }
}
