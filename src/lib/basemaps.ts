import type { StyleSpecification } from "maplibre-gl";

/**
 * 背景地図の定義。すべて API キー不要のタイルを使用する。
 * - 地理院地図 標準地図 / シームレス空中写真（衛星）
 * - OpenStreetMap
 */
export type BasemapId = "gsi-std" | "gsi-photo" | "osm";

export interface BasemapDef {
  id: BasemapId;
  label: string;
  /** style 内の layer id（表示切替に使用） */
  layerId: string;
}

export const BASEMAPS: BasemapDef[] = [
  { id: "gsi-std", label: "地理院 標準地図", layerId: "gsi-std-layer" },
  { id: "gsi-photo", label: "地理院 衛星写真", layerId: "gsi-photo-layer" },
  { id: "osm", label: "OpenStreetMap", layerId: "osm-layer" },
];

const GSI_ATTR =
  '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">地理院タイル</a>';
const OSM_ATTR =
  '&copy; <a href="http://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

/**
 * 3 種の背景レイヤーをすべて含む初期スタイル。
 * 既定で表示するレイヤー以外は visibility:none にしておき、実行時に切り替える。
 */
export function buildBaseStyle(defaultBasemap: BasemapId): StyleSpecification {
  const vis = (id: BasemapId) =>
    (id === defaultBasemap ? "visible" : "none") as "visible" | "none";

  return {
    version: 8,
    sources: {
      "gsi-std": {
        type: "raster",
        tiles: ["https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: 18,
        attribution: GSI_ATTR,
      },
      "gsi-photo": {
        type: "raster",
        tiles: [
          "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg",
        ],
        tileSize: 256,
        maxzoom: 18,
        attribution: GSI_ATTR,
      },
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: 19,
        attribution: OSM_ATTR,
      },
    },
    layers: [
      {
        id: "gsi-std-layer",
        type: "raster",
        source: "gsi-std",
        layout: { visibility: vis("gsi-std") },
      },
      {
        id: "gsi-photo-layer",
        type: "raster",
        source: "gsi-photo",
        layout: { visibility: vis("gsi-photo") },
      },
      {
        id: "osm-layer",
        type: "raster",
        source: "osm",
        layout: { visibility: vis("osm") },
      },
    ],
  };
}
