import { useEffect, useMemo, useState } from "react";
import { MapView } from "@/components/MapView";
import { ControlPanel } from "@/components/ControlPanel";
import { RadarTimeline } from "@/components/RadarTimeline";
import {
  fetchHimawariLatest,
  fetchRadarTimes,
  himawariTileUrl,
  radarTileUrl,
  type JmaTime,
} from "@/lib/jma";
import type { BasemapId } from "@/lib/basemaps";

export default function App() {
  const [basemap, setBasemap] = useState<BasemapId>("gsi-std");

  const [radarTimes, setRadarTimes] = useState<JmaTime[]>([]);
  const [radarEnabled, setRadarEnabled] = useState(false);
  const [radarOpacity, setRadarOpacity] = useState(0.7);
  const [radarIndex, setRadarIndex] = useState(0);

  const [himawariTime, setHimawariTime] = useState<JmaTime | null>(null);
  const [himawariEnabled, setHimawariEnabled] = useState(false);

  const [areaSqMeters, setAreaSqMeters] = useState<number | null>(null);

  // 気象庁の時刻情報を取得
  useEffect(() => {
    let cancelled = false;
    fetchRadarTimes()
      .then((times) => {
        if (cancelled || times.length === 0) return;
        setRadarTimes(times);
        setRadarIndex(times.length - 1); // 既定は最新フレーム
      })
      .catch((e) => console.error("雨雲レーダー時刻の取得に失敗:", e));
    fetchHimawariLatest()
      .then((t) => {
        if (!cancelled && t) setHimawariTime(t);
      })
      .catch((e) => console.error("ひまわり時刻の取得に失敗:", e));
    return () => {
      cancelled = true;
    };
  }, []);

  const radarTilesUrl = useMemo(() => {
    if (!radarEnabled) return null;
    const t = radarTimes[Math.min(radarIndex, radarTimes.length - 1)];
    return t ? radarTileUrl(t) : null;
  }, [radarEnabled, radarTimes, radarIndex]);

  const himawariTilesUrl = useMemo(() => {
    if (!himawariEnabled || !himawariTime) return null;
    return himawariTileUrl(himawariTime);
  }, [himawariEnabled, himawariTime]);

  return (
    <main className="relative h-full w-full overflow-hidden">
      <MapView
        basemap={basemap}
        radarTilesUrl={radarTilesUrl}
        radarOpacity={radarOpacity}
        himawariTilesUrl={himawariTilesUrl}
        onAreaChange={setAreaSqMeters}
      />

      <ControlPanel
        basemap={basemap}
        onBasemapChange={setBasemap}
        radarEnabled={radarEnabled}
        onRadarToggle={setRadarEnabled}
        radarOpacity={radarOpacity}
        onRadarOpacityChange={setRadarOpacity}
        radarReady={radarTimes.length > 0}
        himawariEnabled={himawariEnabled}
        onHimawariToggle={setHimawariEnabled}
        himawariReady={himawariTime != null}
        areaSqMeters={areaSqMeters}
      />

      {radarEnabled && (
        <RadarTimeline
          times={radarTimes}
          index={radarIndex}
          onIndexChange={setRadarIndex}
        />
      )}
    </main>
  );
}
