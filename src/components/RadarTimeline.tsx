import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { formatJmaTime, type JmaTime } from "@/lib/jma";

interface RadarTimelineProps {
  times: JmaTime[];
  index: number;
  onIndexChange: (i: number) => void;
}

export function RadarTimeline({ times, index, onIndexChange }: RadarTimelineProps) {
  const [playing, setPlaying] = useState(false);
  const indexRef = useRef(index);
  indexRef.current = index;

  useEffect(() => {
    if (!playing || times.length <= 1) return;
    const timer = window.setInterval(() => {
      onIndexChange((indexRef.current + 1) % times.length);
    }, 700);
    return () => window.clearInterval(timer);
  }, [playing, times.length, onIndexChange]);

  if (times.length === 0) return null;
  const safeIndex = Math.min(index, times.length - 1);
  const current = times[safeIndex];

  return (
    <Card className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 bg-card/95 px-3 py-2 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <Button
        size="icon"
        variant="secondary"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "停止" : "再生"}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
      <div className="w-48 sm:w-64">
        <Slider
          min={0}
          max={times.length - 1}
          step={1}
          value={[safeIndex]}
          onValueChange={(v) => {
            setPlaying(false);
            onIndexChange(v[0]);
          }}
        />
      </div>
      <span className="w-24 text-right text-sm font-medium tabular-nums">
        {current ? formatJmaTime(current.validtime) : ""}
      </span>
    </Card>
  );
}
