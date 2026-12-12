import Image from "next/image";

import { Badge } from "@/components/ui/badge";

// Decorative preview of the app on the dark half of the login screen. Static sample data.
const WEEK_BARS = [
  { day: "T", height: 55 },
  { day: "W", height: 60 },
  { day: "T", height: 65 },
  { day: "F", height: 57 },
  { day: "S", height: 69 },
  { day: "S", height: 80, isToday: true },
  { day: "M", height: 67 },
];

const RINGS = [
  { src: "/login/ring-lg.svg", size: 900, left: 180, top: -260 },
  { src: "/login/ring-md.svg", size: 640, left: 310, top: -130 },
  { src: "/login/ring-sm.svg", size: 380, left: 440, top: 0 },
];

export function LoginShowcase() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground">
      {RINGS.map((ring) => (
        <Image
          key={ring.src}
          src={ring.src}
          alt=""
          width={ring.size}
          height={ring.size}
          unoptimized
          className="pointer-events-none absolute max-w-none"
          style={{ left: ring.left, top: ring.top }}
        />
      ))}

      <div className="relative flex items-center gap-2.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-foreground text-[17px] font-bold text-primary">
          D
        </div>
        <span className="text-lg font-semibold">Dukaan</span>
      </div>

      <div aria-hidden className="relative h-[400px] w-[560px] text-foreground">
        <div className="absolute top-0 left-[300px] flex flex-col gap-1 rounded-2xl bg-card p-5 shadow-lg">
          <p className="text-small font-medium text-muted-foreground">
            This week
          </p>
          <p className="text-[22px] font-semibold">PKR 312,400</p>
          <div className="flex items-end gap-2 pt-3">
            {WEEK_BARS.map((bar, index) => (
              <div
                key={index}
                className={
                  bar.isToday
                    ? "w-[22px] rounded-t bg-primary"
                    : "w-[22px] rounded-t bg-border"
                }
                style={{ height: bar.height }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {WEEK_BARS.map((bar, index) => (
              <span
                key={index}
                className="w-[22px] text-center text-[10px] text-muted-foreground"
              >
                {bar.day}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute top-[120px] left-5 flex w-[260px] flex-col gap-1.5 rounded-xl border bg-card p-4 shadow-lg">
          <p className="text-small font-medium text-muted-foreground">
            Today&apos;s sales
          </p>
          <p className="text-h1 font-semibold">PKR 48,250</p>
          <p className="text-caption whitespace-pre text-muted-foreground">
            126 bills · +8% vs yesterday
          </p>
        </div>

        <div className="absolute top-[240px] left-[330px] flex flex-col gap-1.5 rounded-2xl bg-card p-4 shadow-lg">
          <div className="flex items-center gap-2">
            <p className="text-small font-medium text-muted-foreground">
              Finance
            </p>
            <Badge variant="success">Counted</Badge>
          </div>
          <p className="text-h2 font-semibold">PKR 41,600</p>
          <p className="text-caption text-muted-foreground">
            Drawer matches expected cash
          </p>
        </div>

        <div className="absolute top-[290px] left-[60px] flex items-center gap-2 rounded-full bg-card py-2 pr-3.5 pl-2.5 shadow-lg">
          <Badge variant="danger">Out</Badge>
          <span className="text-caption font-medium">Sticky notes, yellow</span>
        </div>
      </div>

      <div className="relative flex flex-col gap-3">
        <p className="w-[520px] text-[34px] leading-[1.18] font-semibold tracking-[-0.51px]">
          Every bill, purchase and rupee in one place.
        </p>
        <p className="w-[460px] text-[15px] leading-normal opacity-60">
          Make bills at the counter, keep stock up to date and close each day
          with a cash check.
        </p>
      </div>
    </div>
  );
}
