/** Delay before first install prompt so the user isn't interrupted on load. */
export const PWA_INSTALL_PROMPT_DELAY_MS = 4_000;

/** After soft dismiss, wait this long before offering install again. */
export const PWA_INSTALL_DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

export const PWA_INSTALL_DISMISS_KEY = "neshanyar:pwa-install-dismissed-at";

export const PWA_INSTALL_NEVER_KEY = "neshanyar:pwa-install-never";
