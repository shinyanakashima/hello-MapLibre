import { Layers, CloudRain, Satellite, Ruler } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { BASEMAPS, type BasemapId } from "@/lib/basemaps";
import { cn } from "@/lib/utils";

interface ControlPanelProps {
  basemap: BasemapId;
  onBasemapChange: (id: BasemapId) => void;
  radarEnabled: boolean;
  onRadarToggle: (v: boolean) => void;
  radarOpacity: number;
  onRadarOpacityChange: (v: number) => void;
  radarReady: boolean;
  himawariEnabled: boolean;
  onHimawariToggle: (v: boolean) => void;
  himawariReady: boolean;
  areaSqMeters: number | null;
}

function formatArea(m2: number): string {
  if (m2 >= 1_000_000) return `${(m2 / 1_000_000).toFixed(2)} km²`;
  if (m2 >= 10_000) return `${(m2 / 10_000).toFixed(2)} ha`;
  return `${Math.round(m2).toLocaleString()} m²`;
}

export function ControlPanel(props: ControlPanelProps) {
  return (
    <Card className="absolute right-2 top-2 z-10 w-64 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Layers className="size-4" />
          レイヤー
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 背景地図 */}
        <div className="space-y-1.5">
          <Label className="text-muted-foreground text-xs">背景地図</Label>
          <div className="grid grid-cols-1 gap-1">
            {BASEMAPS.map((b) => (
              <Button
                key={b.id}
                size="sm"
                variant={props.basemap === b.id ? "default" : "outline"}
                className={cn("justify-start", props.basemap === b.id && "font-semibold")}
                onClick={() => props.onBasemapChange(b.id)}
              >
                {b.label}
              </Button>
            ))}
          </div>
        </div>

        {/* ひまわり */}
        <div className="flex items-center justify-between">
          <Label
            htmlFor="himawari"
            className="flex items-center gap-2"
          >
            <Satellite className="size-4" />
            ひまわり衛星
          </Label>
          <Switch
            id="himawari"
            checked={props.himawariEnabled}
            disabled={!props.himawariReady}
            onCheckedChange={props.onHimawariToggle}
          />
        </div>

        {/* 雨雲レーダー */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="radar" className="flex items-center gap-2">
              <CloudRain className="size-4" />
              雨雲レーダー
            </Label>
            <Switch
              id="radar"
              checked={props.radarEnabled}
              disabled={!props.radarReady}
              onCheckedChange={props.onRadarToggle}
            />
          </div>
          {props.radarEnabled && (
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">
                不透明度 {Math.round(props.radarOpacity * 100)}%
              </Label>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={[props.radarOpacity]}
                onValueChange={(v) => props.onRadarOpacityChange(v[0])}
              />
            </div>
          )}
        </div>

        {/* 面積計測の結果 */}
        <div className="border-t pt-3">
          <Label className="text-muted-foreground flex items-center gap-2 text-xs">
            <Ruler className="size-4" />
            面積計測
          </Label>
          {props.areaSqMeters != null ? (
            <p className="mt-1 text-lg font-bold tabular-nums">
              {formatArea(props.areaSqMeters)}
            </p>
          ) : (
            <p className="text-muted-foreground mt-1 text-xs">
              左上のポリゴンツールで範囲を描画
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
