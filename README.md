# Butterfly — Global Systems Intelligence

A browser-based exploratory dashboard for current weather context, public development indicators, and simplified disruption scenarios across agriculture, medicine, transport, and financial systems. Butterfly highlights how small triggers can cascade across connected domains.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

```bash
npm run build
npm run preview
```

## Data sources and limitations

- **Weather:** current conditions from the free Open-Meteo API. The default global view uses Geneva as a clearly labeled reference point; it is not a global average. Select a listed country to see local reference-city weather.
- **Sector indicators:** latest available country/global observations from the World Bank Indicators API (no API key). Reporting periods vary and values can be several years old. Where no suitable public indicator is connected, the UI uses an explicitly labeled illustrative baseline.
- **Transport fuel-cost proxy:** consumer inflation is a broad cost-pressure indicator, not a fuel-price quote.
- **Trend charts and scenario effects:** illustrative model-generated visuals and directional assumptions, not historical measurements, validated forecasts, early warnings, or operational advice. The scenario lab scales impacts with intensity and duration, animates effects across a selectable timeline, and maps domain connections. Four small-trigger "Butterfly effect" scenarios demonstrate cross-domain cascades. For a connected domain without explicit indicator effects, it estimates a directional spillover at 28% of the event's mean direct impact.
- **Stock market context:** market capitalization and annual stocks-traded value use the latest available World Bank observations. They are historical annual values, not live exchange prices or investment signals.

External APIs require an internet connection and may be rate-limited or temporarily unavailable. If the weather API cannot be reached, the interface labels its fallback as unavailable and does not present it as live. World Bank failures fall back to labeled illustrative baselines.
