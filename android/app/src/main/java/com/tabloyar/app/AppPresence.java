package com.tabloyar.app;

/** Tracks whether MainActivity is visible so native poll does not double-fire with JS. */
public final class AppPresence {
    private static volatile boolean visible = true;

    private AppPresence() {}

    public static void setVisible(boolean value) {
        visible = value;
    }

    public static boolean isVisible() {
        return visible;
    }
}
