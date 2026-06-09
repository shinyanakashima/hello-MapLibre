# 技術選定書 — hello-MapLibre

参考実装: https://zksdx.org/map/Lab/WebGIS/MapLibre/
前提: `shinyanakashima/llm-workflows` の `preferences/tech-stack.md` および `preferences/deployment-policy.md`

## 1. 背景

参考サイト配下には 2 つの実験ページが存在する。

1. `mapbox-gl-draw.html` — mapbox-gl-draw + Turf.js でポリゴンを描画し面積を計測（背景は
   MapTiler スタイルで **API キーが直書き**）。
2. `rader-map-with-Himawari.html` — 気象庁ナウキャスト API で雨雲レーダーを重畳（背景 OSM。
   ファイル名のひまわり衛星画像は実装がコメントアウトされたまま）。

本プロジェクトでは、この 2 つを **融合・発展** させた WebGIS
「雨雲レーダー × エリア計測」を、前提ドキュメントに沿った構成で構築する。
あわせて MapTiler の API キー依存を排除し、全機能をキー不要のオープンタイル／API で実現する。

### 実装する機能

- 背景地図切り替え（地理院 標準／地理院 衛星／OSM）
- 雨雲レーダー重畳 ＋ タイムスライダーによる時系列再生（気象庁 高解像度降水ナウキャスト）
- ひまわり衛星画像の重畳（②で死んでいた機能を復活。トゥルーカラー再現画像）
- ポリゴン描画による面積計測（mapbox-gl-draw + @turf/area）
- 現在地・ズーム・スケール・出典表記

## 2. 確定した選定

| 観点 | 採用 | 根拠 |
|---|---|---|
| フロントエンド | React 18 + TypeScript | tech-stack.md のフロント最優先 |
| ビルドツール | Vite | tech-stack.md |
| パッケージマネージャ | pnpm | tech-stack.md |
| UI | Tailwind CSS v4 + shadcn/ui | tech-stack.md（レイヤー切替パネル等に使用） |
| 地図ライブラリ | MapLibre GL JS（npm 同梱・CDN 廃止） | tech-stack.md（MapLibre 優先・ライブラリ同梱） |
| 地図背景（既定） | 地理院地図 標準地図 | tech-stack.md（地理院地図をデフォルト） |
| 地図背景（追加） | 地理院 シームレス空中写真（衛星）トグル | tech-stack.md（衛星/標準切替） |
| 配信先 | GitHub Pages | deployment-policy.md（公開・静的フロント → GitHub Pages） |
| CI/CD | GitHub Actions（build → Pages デプロイ） | 静的配信の自動化 |

## 3. 前提との適合と相違

- **適合**: 地図 = MapLibre、APIキー不要（地理院地図・OSM はキー不要）、自己完結・
  ライブラリ同梱（CDN ではなく npm バンドル）、静的配信、再現性。公開・静的フロントのため
  deployment-policy.md に従い GitHub Pages を選定（dynamic / residency 要件なし）。
- **参考実装との意図的な相違**:
  - 背景タイルを OSM → 地理院地図（標準）に変更し、衛星トグルを追加（tech-stack.md の方針優先）。
  - CDN 読み込み → npm 同梱 + 静的ビルド（同梱・再現性の方針優先）。

## 4. 構成イメージ

```
フロント : React 18 + TypeScript
ビルド   : Vite + pnpm
UI       : Tailwind CSS v4 + shadcn/ui
地図      : MapLibre GL JS（npm 同梱）
背景      : 地理院地図 標準地図（既定） / 地理院 シームレス空中写真（衛星トグル）
中心      : [139.66735, 35.67299]（東京）, zoom 13  ※参考実装を踏襲
配信      : GitHub Pages（vite config の base を "/hello-MapLibre/" に設定）
CI       : GitHub Actions（pnpm install → build → actions/deploy-pages）
```

## 5. 留意点

- 地理院地図タイルは `https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png`（標準地図）、
  `.../seamlessphoto/{z}/{x}/{y}.jpg`（シームレス空中写真）。出典表記（attribution）を必須とする。
- GitHub Pages はサブパス配信のため、Vite の `base` 設定とアセットパスに注意。
