/**
 * 気象庁（JMA）のオープンなタイル・時刻 API を扱うユーティリティ。
 * いずれも API キー不要。出典表記は地図上の attribution で行う。
 */

const JMA_BASE = "https://www.jma.go.jp/bosai";

export interface JmaTime {
  basetime: string;
  validtime: string;
}

interface JmaTimeRaw {
  basetime: string;
  validtime: string;
  elements?: string[];
}

async function fetchTimes(url: string): Promise<JmaTime[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`JMA time API error: ${res.status}`);
  const json = (await res.json()) as JmaTimeRaw[];
  return json.map((t) => ({ basetime: t.basetime, validtime: t.validtime }));
}

/**
 * 降水ナウキャスト（雨雲レーダー）の実況時刻一覧（直近約 1 時間・5 分刻み）。
 * 古い→新しい の順に並べ替えて返す。
 */
export async function fetchRadarTimes(): Promise<JmaTime[]> {
  const times = await fetchTimes(`${JMA_BASE}/jmatile/data/nowc/targetTimes_N1.json`);
  return times.slice().sort((a, b) => a.validtime.localeCompare(b.validtime));
}

/** 降水ナウキャスト（高解像度降水ナウキャスト hrpns）のタイル URL テンプレート。 */
export function radarTileUrl(t: JmaTime): string {
  return `${JMA_BASE}/jmatile/data/nowc/${t.basetime}/none/${t.validtime}/surf/hrpns/{z}/{x}/{y}.png`;
}

export const RADAR_ATTR =
  '<a href="https://www.jma.go.jp/bosai/nowc/" target="_blank" rel="noreferrer">気象庁 ナウキャスト</a>';

/** ひまわり（衛星画像）の最新時刻を 1 件取得。 */
export async function fetchHimawariLatest(): Promise<JmaTime | null> {
  const times = await fetchTimes(`${JMA_BASE}/himawari/data/satimg/targetTimes_jp.json`);
  if (times.length === 0) return null;
  return times.reduce((a, b) => (a.validtime > b.validtime ? a : b));
}

/**
 * ひまわり タイル URL テンプレート。
 * REP/ETC = 「トゥルーカラー再現画像」（昼夜問わず見やすい代表画像）。
 */
export function himawariTileUrl(t: JmaTime): string {
  return `${JMA_BASE}/himawari/data/satimg/${t.basetime}/jp/${t.validtime}/REP/ETC/{z}/{x}/{y}.jpg`;
}

export const HIMAWARI_ATTR =
  '<a href="https://www.jma.go.jp/bosai/map.html#contents=himawari" target="_blank" rel="noreferrer">気象庁 ひまわり</a>';

/** "20240101120000" 形式の時刻文字列を "MM/DD HH:mm"（JST 表示）に整形。 */
export function formatJmaTime(validtime: string): string {
  // validtime は UTC。JST(+9h) に変換して表示する。
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(validtime);
  if (!m) return validtime;
  const [, y, mo, d, h, mi] = m;
  const utc = new Date(
    Date.UTC(+y, +mo - 1, +d, +h, +mi, 0),
  );
  const jst = new Date(utc.getTime() + 9 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(jst.getUTCMonth() + 1)}/${pad(jst.getUTCDate())} ${pad(
    jst.getUTCHours(),
  )}:${pad(jst.getUTCMinutes())}`;
}
