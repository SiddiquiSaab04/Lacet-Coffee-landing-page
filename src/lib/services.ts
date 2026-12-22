/**
 * The two places this site needs a backend. Both are stubs: they succeed locally and send nothing.
 * Replace the bodies with real requests before launch.
 */
export const subscribe = async (_email: string): Promise<boolean> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return true
}

/** Return a checkout URL to send the visitor to, or null while no payment provider is connected. */
export const createCheckout = async (): Promise<string | null> => null
