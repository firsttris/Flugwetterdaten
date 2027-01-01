import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Droplet, Thermometer, Waves } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/status";
import { estimateSurfaceSpeedKmh, type River, type WaterTemp } from "@/lib/api";
import { formatDateTime, formatNumber } from "@/lib/units";

type Polled<T> = { data: T | null; error: Error | null };

const TREND_THRESHOLD_CM = 2;
const OUTDATED_AFTER_MS = 3 * 3600_000;

const FLOOD = {
  high: { variant: "destructive", label: "Hochwasser" },
  low: { variant: "water", label: "Niedrigwasser" },
  normal: { variant: "good", label: "Normal" },
  unknown: { variant: "outline", label: "Unbekannt" },
  outdated: { variant: "outline", label: "Veraltet" },
} as const;

export function RiverStats({ river, temp, now }: { river: Polled<River>; temp: Polled<WaterTemp>; now: number }) {
  const r = river.data;
  const trend = r?.levelYesterday == null ? null : r.level - r.levelYesterday;
  const hasTime = !!r && !Number.isNaN(r.levelTime.getTime());
  const isOutdated = (time: Date | null) => !(now - (time?.getTime() ?? Number.NaN) < OUTDATED_AFTER_MS); // ohne Messzeit auch
  const outdated = !!r && isOutdated(r.levelTime);
  const flowOutdated = r?.flow != null && isOutdated(r.flowTime);
  const flow = flowOutdated ? null : r?.flow;
  // Ein altes „Hochwasser“ bleibt als Warnung stehen, alles andere wäre eine Entwarnung
  const flood = r && (outdated && r.floodState !== "high" ? FLOOD.outdated : FLOOD[r.floodState]);

  return (
    <section className="grid grid-cols-2 gap-3">
      <Stat
        title="Wassertemperatur"
        icon={<Thermometer />}
        value={temp.data?.value}
        failed={!!temp.error && !temp.data}
        sub={temp.data && `LUBW · ${temp.data.measured}`}
      />
      <Stat
        title="Pegel Iffezheim"
        icon={<Waves />}
        value={r && `${formatNumber(r.level)} cm`}
        failed={!!river.error && !r}
        sub={
          r && (
            <>
              {outdated && <span>veraltet</span>}
              {!outdated && trend != null && (
                <Badge variant="water">
                  {trend > TREND_THRESHOLD_CM ? <><ArrowUp />steigend</> : trend < -TREND_THRESHOLD_CM ? <><ArrowDown />fallend</> : "stabil"}
                </Badge>
              )}
              {r.levelYesterday != null && <span>gestern {formatNumber(r.levelYesterday)} cm</span>}
            </>
          )
        }
      />
      <Stat
        title="Strömung"
        icon={<ArrowRight />}
        value={flow != null ? `ca. ${formatNumber(estimateSurfaceSpeedKmh(flow), 1)} km/h` : r ? "–" : undefined}
        failed={!!river.error && !r}
        sub={flowOutdated ? "Abfluss veraltet" : flow != null && `Abfluss ${formatNumber(flow)} m³/s · geschätzt`}
      />
      <Stat
        title="Hochwasser"
        icon={<Droplet />}
        value={
          flood && (
            <Badge variant={flood.variant} className="text-sm">
              {flood.label}
            </Badge>
          )
        }
        failed={!!river.error && !r}
        sub={r && `Pegelonline · ${hasTime ? formatDateTime(r.levelTime) : "Messzeit fehlt"}${outdated && hasTime ? " · veraltet" : ""}`}
      />
    </section>
  );
}

function Stat({ title, icon, value, sub, failed }: { title: string; icon: ReactNode; value: ReactNode; sub?: ReactNode; failed: boolean }) {
  return (
    <Card className="flex flex-col gap-1 px-4 py-3.5">
      <div className="flex items-center justify-between gap-1.5 text-xs text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
        {title}
        {icon}
      </div>
      <div className="text-2xl font-semibold tracking-tight tabular-nums">
        {value ?? (failed ? <span className="text-base font-normal text-muted-foreground">nicht verfügbar</span> : <Skeleton className="my-1 h-6 w-24" />)}
      </div>
      {sub && <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{sub}</div>}
    </Card>
  );
}
