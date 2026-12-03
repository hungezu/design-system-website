/** Optional external Storybook. The in-platform examples are always available. */
export function configuredStorybookUrl(binding: string | undefined): string | undefined {
  const base = import.meta.env.VITE_STORYBOOK_URL
  if (!base || !binding?.startsWith('?path=/')) return undefined
  try {
    const storybook = new URL(base)
    if (storybook.protocol !== 'http:' && storybook.protocol !== 'https:') return undefined
    storybook.search = binding
    storybook.hash = ''
    return storybook.href
  } catch {
    return undefined
  }
}
