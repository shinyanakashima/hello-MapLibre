# hello-MapLibre — 雨雲レーダー × エリア計測 WebGIS

[zksdx.org の MapLibre サンプル](https://zksdx.org/map/Lab/WebGIS/MapLibre/) 配下にあった
2 つの実験（ポリゴン描画＋面積計測 / 気象庁の雨雲レーダー）を **融合・発展** させた WebGIS です。

## 機能

- **背景地図の切り替え**: 地理院 標準地図（既定）／地理院 衛星写真／OpenStreetMap
- **雨雲レーダー**: 気象庁 高解像度降水ナウキャストを重畳。タイムスライダーで時系列を再生
- **ひまわり衛星画像**: 気象庁ひまわり（トゥルーカラー再現画像）の最新フレームを重畳
- **エリア計測**: ポリゴンを描画して面積（m² / ha / km²）を計測（mapbox-gl-draw + Turf.js）
- **その他**: 現在地（GeolocateControl）、ズーム、スケール、出典表記

> すべて **API キー不要** のオープンタイル／API（地理院・気象庁・OSM）のみで動作します。

## 技術スタック

| 領域 | 採用 |
| --- | --- |
| フロントエンド | React 18 + TypeScript |
| ビルド | Vite |
| パッケージマネージャ | pnpm |
| UI | Tailwind CSS v4 + shadcn/ui |
| 地図 | MapLibre GL JS（npm 同梱） |
| 描画・計測 | @mapbox/mapbox-gl-draw + @turf/turf |
| 配信 | GitHub Pages（GitHub Actions） |

選定理由は [`docs/tech-selection.md`](./docs/tech-selection.md) を参照。

## 開発

```bash
pnpm install
pnpm dev        # 開発サーバ
pnpm build      # 型チェック + 本番ビルド（dist/）
pnpm preview    # ビルド成果物のプレビュー
```

## デプロイ（GitHub Pages）

`main` ブランチへの push で `.github/workflows/deploy.yml` が実行され、GitHub Pages に公開されます。
リポジトリの **Settings → Pages → Source** を **GitHub Actions** に設定してください。
サブパス配信（`/hello-MapLibre/`）は Vite の `base` を CI 上で自動設定します。

## 出典

- 地理院タイル（国土地理院）
- 気象庁 ナウキャスト／ひまわり
- © OpenStreetMap contributors
