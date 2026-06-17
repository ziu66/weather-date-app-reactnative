import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";

const C = {
  deepCrimson:      "#4A0E17",
  darkBurgundy:     "#2A080C",
  metallicGold:     "#D4AF37",
  white:            "#FFFFFF",
  mediumGray:       "#A3A3A3",
  translucentWhite: "rgba(255,255,255,0.07)",
  softWhiteBorder:  "rgba(255,255,255,0.12)",
  translucentBlack: "rgba(0,0,0,0.2)",
};

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windspeed: number;
}

function getWeatherCondition(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3)  return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  return "Thunderstorm";
}

function formatTime(date: Date): string {
  let h = date.getHours();
  const m    = String(date.getMinutes()).padStart(2, "0");
  const s    = String(date.getSeconds()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m}:${s} ${ampm}`;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year:    "numeric",
    month:   "long",
    day:     "numeric",
  });
}

export default function HomeScreen() {
  const [now, setNow]               = useState(new Date());
  const [weather, setWeather]       = useState<WeatherData | null>(null);
  const [loading, setLoading]       = useState(true);
  const [locationName, setLocationName] = useState("FETCHING LOCATION...");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

useEffect(() => {
  const API_KEY = "01f8d250886d40eebaa85119261706";

  const fetchWeather = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;

      const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geo[0]) {
        setLocationName(`${geo[0].city}, ${geo[0].country}`.toUpperCase());
      }

      const url =
        `https://api.weatherapi.com/v1/current.json` +
        `?key=${API_KEY}` +
        `&q=${latitude},${longitude}` +
        `&aqi=no`;
      const res  = await fetch(url);
      const data = await res.json();
      const c    = data.current;
      setWeather({
        temp:      Math.round(c.temp_c),
        condition: c.condition.text,
        humidity:  c.humidity,
        windspeed: Math.round(c.wind_kph),
      });
    } catch (e) {
      console.log("Error:", e);
      setWeather({ temp: 31, condition: "Partly Cloudy", humidity: 65, windspeed: 12 });
    } finally {
      setLoading(false);
    }
  };

  fetchWeather();
  const id = setInterval(fetchWeather, 5 * 60 * 1000);
  return () => clearInterval(id);
}, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.darkBurgundy} />
      <LinearGradient colors={[C.deepCrimson, C.darkBurgundy]} style={styles.bg}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Location Pill */}
          <View style={styles.locationPill}>
            <Ionicons name="location-sharp" size={16} color={C.metallicGold} />
            <Text style={styles.locationText}>{locationName}</Text>
          </View>

          {/* Current Time Card */}
          <View style={styles.card}>
            <View style={styles.cardLabel}>
              <Ionicons name="time-outline" size={16} color={C.metallicGold} />
              <Text style={styles.labelText}>CURRENT TIME</Text>
            </View>
            <Text style={styles.clockText}>{formatTime(now)}</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={14} color={C.mediumGray} />
              <Text style={styles.dateText}>{formatDate(now)}</Text>
            </View>
          </View>

          {/* Weather Card */}
          <View style={styles.card}>
            <View style={styles.cardLabel}>
              <Ionicons name="partly-sunny-outline" size={16} color={C.metallicGold} />
              <Text style={styles.labelText}>WEATHER UPDATES</Text>
            </View>
            {loading ? (
              <ActivityIndicator color={C.metallicGold} size="large" style={{ marginVertical: 20 }} />
            ) : (
              <>
                <Text style={styles.tempText}>{weather?.temp}°C</Text>
                <Text style={styles.conditionText}>{weather?.condition}</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statBlock}>
                    <Text style={styles.statLabel}>HUMIDITY</Text>
                    <Text style={styles.statValue}>{weather?.humidity}%</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.statBlock}>
                    <Text style={styles.statLabel}>WIND</Text>
                    <Text style={styles.statValue}>{weather?.windspeed} km/h</Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Branding Card */}
          <View style={styles.card}>
            <View style={styles.cardLabel}>
              <MaterialCommunityIcons name="react" size={18} color={C.metallicGold} />
              <Text style={styles.labelText}>REACT NATIVE</Text>
            </View>
            <Text style={styles.brandName}>SIR MAGS</Text>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <MaterialCommunityIcons name="react" size={14} color={C.metallicGold} />
          <Text style={styles.footerText}>REACT NATIVE  •  LIVE MONITORS</Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.darkBurgundy,
  },
  bg: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    gap: 16,
  },
  locationPill: {
    flexDirection:     "row",
    alignItems:        "center",
    alignSelf:         "center",
    gap:               6,
    backgroundColor:   C.translucentBlack,
    borderWidth:       1,
    borderColor:       C.softWhiteBorder,
    borderRadius:      30,
    paddingVertical:   8,
    paddingHorizontal: 18,
    marginBottom:      55,
  },
  locationText: {
    color:         C.white,
    fontSize:      13,
    fontWeight:    "600",
    letterSpacing: 1,
  },
  card: {
    backgroundColor: C.translucentWhite,
    borderWidth:     1,
    borderColor:     C.softWhiteBorder,
    borderRadius:    20,
    padding:         20,
    shadowColor:     "#000",
    shadowOpacity:   0.2,
    shadowRadius:    8,
    shadowOffset:    { width: 0, height: 4 },
  },
  cardLabel: {
    flexDirection: "row",
    alignItems:    "center",
    gap:           6,
    marginBottom:  12,
  },
  labelText: {
    color:         C.metallicGold,
    fontSize:      12,
    fontWeight:    "700",
    letterSpacing: 2,
  },
  clockText: {
    color:         C.white,
    fontSize:      42,
    fontWeight:    "800",
    letterSpacing: -1,
    marginBottom:  6,
  },
  dateRow: {
    flexDirection: "row",
    alignItems:    "center",
    gap:           6,
  },
  dateText: {
    color:    C.mediumGray,
    fontSize: 13,
  },
  tempText: {
    color:         C.white,
    fontSize:      56,
    fontWeight:    "800",
    letterSpacing: -2,
    lineHeight:    64,
  },
  conditionText: {
    color:        C.white,
    fontSize:     16,
    marginBottom: 20,
    marginTop:    4,
  },
  statsRow: {
    flexDirection:   "row",
    backgroundColor: C.translucentBlack,
    borderRadius:    12,
    overflow:        "hidden",
  },
  statBlock: {
    flex:            1,
    alignItems:      "center",
    paddingVertical: 14,
  },
  divider: {
    width:           1,
    backgroundColor: C.softWhiteBorder,
    marginVertical:  10,
  },
  statLabel: {
    color:         C.mediumGray,
    fontSize:      11,
    letterSpacing: 1.5,
    marginBottom:  4,
  },
  statValue: {
    color:      C.white,
    fontSize:   20,
    fontWeight: "700",
  },
  brandName: {
    color:         C.white,
    fontSize:      36,
    fontWeight:    "900",
    letterSpacing: 2,
    marginTop:     4,
    textAlign: "center",
  },
  footer: {
    flexDirection:   "row",
    justifyContent:  "center",
    alignItems:      "center",
    gap:             8,
    paddingVertical: 16,
    borderTopWidth:  1,
    borderTopColor:  C.softWhiteBorder,
  },
  footerText: {
    color:         C.white,
    fontSize:      11,
    fontWeight:    "600",
    letterSpacing: 2,
  },
});