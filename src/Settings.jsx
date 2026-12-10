export default function Settings({
  theme,
  onToggleTheme,
  userLocation,
  locationStatus,
  onRefreshLocation,
}) {
  const isDark = theme === "dark";

  return (
    <section className="section">
      <div className="container">
        <div className="page-head reveal is-visible">
          <span className="section-eyebrow">Preferences</span>
          <h1 className="section-title menu-title-green">Setting</h1>
          <p className="section-subtitle">
            Customize your Cafe Gemini theme and location preferences.
          </p>
        </div>

        <div className="settings-card reveal is-visible">
          <div className="settings-row">
            <div className="settings-row-info">
              <h2 className="settings-row-title">Dark Mode</h2>
              <p className="settings-row-desc">
                {isDark
                  ? "Dark theme is currently active."
                  : "Switch to dark theme for comfortable night browsing."}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label={isDark ? "Disable dark mode" : "Enable dark mode"}
              className={`settings-switch${isDark ? " is-on" : ""}`}
              onClick={onToggleTheme}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h2 className="settings-row-title">Current Location</h2>
              <p className="settings-row-desc">
                {locationStatus === "loading"
                  ? "Detecting your location..."
                  : userLocation
                  ? `Showing: ${userLocation}`
                  : "Location is not enabled yet."}
              </p>
            </div>

            <button
              type="button"
              className="settings-action-btn"
              onClick={onRefreshLocation}
              disabled={locationStatus === "loading"}
            >
              {locationStatus === "loading" ? "Detecting..." : "Update"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}