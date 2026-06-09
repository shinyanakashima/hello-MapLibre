import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { area as turfArea } from "@turf/area";
import { BASEMAPS, buildBaseStyle, type BasemapId } from "@/lib/basemaps";
import { RADAR_ATTR, HIMAWARI_ATTR } from "@/lib/jma";

const RADAR_LAYER = "jma-radar";
const HIMAWARI_LAYER = "jma-himawari";

interface MapViewProps {
  basemap: BasemapId;
  /** 雨雲レーダーのタイル URL テンプレート。null で非表示。 */
  radarTilesUrl: string | null;
  radarOpacity: number;
  /** ひまわりのタイル URL テンプレート。null で非表示。 */
  himawariTilesUrl: string | null;
  onAreaChange: (areaSqMeters: number | null) => void;
}

/** 最初の mapbox-gl-draw レイヤー id（オーバーレイを描画レイヤーの下に挿入するため）。 */
function firstDrawLayerId(map: maplibregl.Map): string | undefined {
  return map
    .getStyle()
    .layers?.find((l) => l.id.startsWith("gl-draw"))?.id;
}

function upsertRasterOverlay(
  map: maplibregl.Map,
  layerId: string,
  tilesUrl: string,
  opacity: number,
  attribution: string,
  beforeId: string | undefined,
) {
  const sourceId = `${layerId}-src`;
  if (map.getLayer(layerId)) map.removeLayer(layerId);
  if (map.getSource(sourceId)) map.removeSource(sourceId);
  map.addSource(sourceId, {
    type: "raster",
    tiles: [tilesUrl],
    tileSize: 256,
    attribution,
  });
  map.addLayer(
    {
      id: layerId,
      type: "raster",
      source: sourceId,
      paint: { "raster-opacity": opacity },
    },
    beforeId,
  );
}

function removeOverlay(map: maplibregl.Map, layerId: string) {
  if (map.getLayer(layerId)) map.removeLayer(layerId);
  const sourceId = `${layerId}-src`;
  if (map.getSource(sourceId)) map.removeSource(sourceId);
}

export function MapView({
  basemap,
  radarTilesUrl,
  radarOpacity,
  himawariTilesUrl,
  onAreaChange,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const loadedRef = useRef(false);
  // 最新の onAreaChange を参照するための ref（イベントハンドラ再登録を避ける）。
  const onAreaChangeRef = useRef(onAreaChange);
  onAreaChangeRef.current = onAreaChange;

  // 初期化（マウント時に 1 回だけ）
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBaseStyle("gsi-std"),
      center: [139.66735, 35.67299], // 参考実装を踏襲（東京）
      zoom: 9,
      minZoom: 1,
      maxZoom: 18,
      attributionControl: false,
    });
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl(), "top-left");
    map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
      }),
      "top-left",
    );
    map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 160, unit: "metric" }),
    );
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right",
    );

    // mapbox-gl-draw を MapLibre のクラス名に合わせる
    const C = (MapboxDraw as unknown as { constants: { classes: Record<string, string> } })
      .constants.classes;
    C.CANVAS = "maplibregl-canvas";
    C.CONTROL_BASE = "maplibregl-ctrl";
    C.CONTROL_PREFIX = "maplibregl-ctrl-";
    C.CONTROL_GROUP = "maplibregl-ctrl-group";
    C.ATTRIBUTION = "maplibregl-ctrl-attrib";

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: { polygon: true, trash: true },
    });
    map.addControl(draw as unknown as maplibregl.IControl, "top-left");

    const updateArea = () => {
      const data = draw.getAll();
      if (data.features.length > 0) {
        onAreaChangeRef.current(turfArea(data));
      } else {
        onAreaChangeRef.current(null);
      }
    };
    map.on("draw.create", updateArea);
    map.on("draw.update", updateArea);
    map.on("draw.delete", updateArea);

    map.on("load", () => {
      loadedRef.current = true;
      // 初期状態を反映するため再レンダーをトリガー（state 経由）
      map.fire("hello:loaded");
    });

    return () => {
      loadedRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 背景地図の切り替え
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      for (const b of BASEMAPS) {
        if (!map.getLayer(b.layerId)) continue;
        map.setLayoutProperty(
          b.layerId,
          "visibility",
          b.id === basemap ? "visible" : "none",
        );
      }
    };
    if (loadedRef.current) apply();
    else map.once("load", apply);
  }, [basemap]);

  // 雨雲レーダー
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (radarTilesUrl) {
        upsertRasterOverlay(
          map,
          RADAR_LAYER,
          radarTilesUrl,
          radarOpacity,
          RADAR_ATTR,
          firstDrawLayerId(map),
        );
      } else {
        removeOverlay(map, RADAR_LAYER);
      }
    };
    if (loadedRef.current) apply();
    else map.once("load", apply);
  }, [radarTilesUrl, radarOpacity]);

  // ひまわり衛星画像（雨雲の下に重ねる）
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (himawariTilesUrl) {
        const beforeId = map.getLayer(RADAR_LAYER)
          ? RADAR_LAYER
          : firstDrawLayerId(map);
        upsertRasterOverlay(
          map,
          HIMAWARI_LAYER,
          himawariTilesUrl,
          0.85,
          HIMAWARI_ATTR,
          beforeId,
        );
      } else {
        removeOverlay(map, HIMAWARI_LAYER);
      }
    };
    if (loadedRef.current) apply();
    else map.once("load", apply);
  }, [himawariTilesUrl]);

  return <div ref={containerRef} className="absolute inset-0" />;
}
