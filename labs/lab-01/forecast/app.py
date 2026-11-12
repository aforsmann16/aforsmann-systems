"""10-day forecast: daily average temperature, with rainy days highlighted.

Weather data comes from Open-Meteo (https://open-meteo.com), a free API
that needs no account or key.
"""

import pandas as pd
import requests
import streamlit as st

# Location for the forecast (Spokane, WA).
CITY = "Spokane, WA"
LATITUDE = 47.6588
LONGITUDE = -117.4260

DAYS = 10
RAINY_CHANCE = 50  # A day is "rainy" when the chance of rain is at least this (%).
# A day is "sunny" when its weather code is one of these (0 = clear sky, 1 = mainly clear).
# Full list of codes: https://open-meteo.com/en/docs (search "WMO Weather interpretation codes").
SUNNY_CODES = {0, 1}

API_URL = "https://api.open-meteo.com/v1/forecast"


@st.cache_data(ttl=3600)  # Reuse the answer for an hour instead of asking every click.
def get_forecast():
    """Ask Open-Meteo for the daily forecast and return its 'daily' section."""
    response = requests.get(
        API_URL,
        params={
            "latitude": LATITUDE,
            "longitude": LONGITUDE,
            "daily": "temperature_2m_mean,precipitation_probability_max,weather_code,wind_speed_10m_max",
            "temperature_unit": "fahrenheit",
            "wind_speed_unit": "mph",
            "timezone": "auto",
            "forecast_days": DAYS,
        },
        timeout=10,
    )
    response.raise_for_status()  # Turn an error reply (like 500) into an exception.
    return response.json()["daily"]


st.title(f"{DAYS}-Day Forecast")
st.subheader(CITY)

try:
    daily = get_forecast()
except requests.RequestException:
    st.error("Couldn't reach the weather service. Check your internet connection and refresh.")
    st.stop()

forecast = pd.DataFrame(
    {
        "Date": pd.to_datetime(daily["time"]).strftime("%a %b %d"),
        "Avg temp (°F)": daily["temperature_2m_mean"],
        "Chance of rain (%)": daily["precipitation_probability_max"],
        "Sunny?": ["☀️ Yes" if code in SUNNY_CODES else "No" for code in daily["weather_code"]],
        "Max wind (mph)": daily["wind_speed_10m_max"],
    }
)
is_rainy = forecast["Chance of rain (%)"] >= RAINY_CHANCE
is_sunny = forecast["Sunny?"] != "No"

# Summary lines above the table.
rainy_dates = forecast.loc[is_rainy, "Date"].tolist()
if rainy_dates:
    st.info("Rainy days: " + ", ".join(rainy_dates))
else:
    st.success(f"No rainy days in the next {DAYS} days.")

sunny_dates = forecast.loc[is_sunny, "Date"].tolist()
if sunny_dates:
    st.success("Sunny days: " + ", ".join(sunny_dates))
else:
    st.warning(f"No sunny days in the next {DAYS} days.")


def highlight_rainy(row):
    """Color the whole row blue if that day is rainy."""
    style = "background-color: #cfe8ff; color: #0b3d66" if is_rainy[row.name] else ""
    return [style] * len(row)


styled = forecast.style.apply(highlight_rainy, axis=1).format(
    {"Avg temp (°F)": "{:.0f}", "Chance of rain (%)": "{:.0f}%", "Max wind (mph)": "{:.0f}"},
    na_rep="—",
)
st.dataframe(styled, hide_index=True, width="stretch")

st.caption(
    f"Highlighted rows have a {RAINY_CHANCE}% or higher chance of rain (or snow). "
    "Sunny means clear or mainly clear skies. "
    "Max wind is the day's highest sustained wind speed. Data: Open-Meteo."
)
