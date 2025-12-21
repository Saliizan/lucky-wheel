import React, { useEffect, useMemo, useRef, useState } from "react";

type Counts = Record<string, number>;

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function easeOutCubic(t: number) {
  const u = 1 - t;
  return 1 - u * u * u;
}

function normalizeAngle(rad: number) {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

function buildColor(i: number, n: number) {
  const hue = (i * (360 / Math.max(1, n))) % 360;
  return `hsl(${hue} 85% 55%)`;
}

export default function App() {
  const [rawNames, setRawNames] = useState<string>(
    "علی\nسارا\nمهدی\nنگار\nرضا\nیاسمن"
  );
  const [counts, setCounts] = useState<Counts>({});
  const [winner, setWinner] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  const [angle, setAngle] = useState(0); // radians

  const names = useMemo(() => {
    const lines = rawNames
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

    // تکراری‌ها حذف می‌شوند (هر اسم یک آیتم)
    const unique = Array.from(new Set(lines));
    return unique;
  }, [rawNames]);

  const colors = useMemo(
    () => names.map((_, i) => buildColor(i, names.length)),
    [names]
  );

  const segSize = useMemo(() => {
    return names.length ? (Math.PI * 2) / names.length : 0;
  }, [names.length]);

  function drawWheel(currentAngle: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ریسپانسیو با DPR
    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(canvas.clientWidth, canvas.clientHeight);
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.44;

    ctx.clearRect(0, 0, size, size);

    // بک‌گراند لطیف داخل بوم
    const bg = ctx.createRadialGradient(
      cx,
      cy,
      radius * 0.1,
      cx,
      cy,
      radius * 1.05
    );
    bg.addColorStop(0, "rgba(255,255,255,0.18)");
    bg.addColorStop(1, "rgba(255,255,255,0.03)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.05, 0, Math.PI * 2);
    ctx.fill();

    if (!names.length) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 16px Vazirmatn, system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("لطفاً اسامی را وارد کنید", cx, cy);
      return;
    }

    // چرخ
    const start0 = currentAngle;
    for (let i = 0; i < names.length; i++) {
      const start = start0 + i * segSize;
      const end = start + segSize;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = colors[i];
      ctx.fill();

      // جداکننده‌ها
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // متن هر بخش
      const mid = (start + end) / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(10,10,10,0.85)";
      ctx.font = "700 14px Vazirmatn, system-ui";
      const label = names[i];
      ctx.fillText(label, radius * 0.92, 0);
      ctx.restore();
    }

    // مرکز
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.font = "800 12px Vazirmatn, system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("START", cx, cy);

    // نشانگر بالا (فلش)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2); // بالا
    ctx.beginPath();
    ctx.moveTo(radius * 1.02, 0);
    ctx.lineTo(radius * 1.18, -10);
    ctx.lineTo(radius * 1.18, 10);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // رندر اولیه و با هر تغییر زاویه/اسم‌ها
  useEffect(() => {
    drawWheel(angle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [angle, names.length, rawNames]);

  // پس از لود شدن فونت‌ها، یک بار redraw می‌زنیم تا متن Canvas با Vazirmatn رندر شود
  useEffect(() => {
    const f = (document as any).fonts;
    if (f?.ready) {
      f.ready.then(() => drawWheel(angle));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onResize = () => drawWheel(angle);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [angle]);

  function pickWinnerIndex(finalAngle: number) {
    // فلش ثابت در بالا: pointerAngle = -π/2
    const pointerAngle = -Math.PI / 2;

    // زاویه‌ای از چرخ که زیر فلش قرار می‌گیرد:
    // با چرخش چرخ، زاویه مؤثر = pointerAngle - angle
    const theta = normalizeAngle(pointerAngle - finalAngle);

    const idx = Math.floor(theta / segSize) % names.length;
    return idx;
  }

  function spin() {
    if (isSpinning) return;

    if (names.length < 2) {
      setWinner(names[0] ?? null);
      if (names[0]) {
        setCounts((prev) => ({
          ...prev,
          [names[0]]: (prev[names[0]] ?? 0) + 1
        }));
      }
      return;
    }

    setIsSpinning(true);
    setWinner(null);

    // برنده را از ابتدا انتخاب می‌کنیم تا پایان چرخ دقیقاً روی او بایستد
    const winIndex = Math.floor(Math.random() * names.length);
    const pointerAngle = -Math.PI / 2;

    // کمی جابه‌جایی تصادفی داخل همان بخش (طبیعی‌تر)
    const jitter = (Math.random() * 0.6 - 0.3) * segSize; // -0.3..+0.3 سگمنت

    // زاویه‌ای که مرکز بخش برنده را زیر فلش بیاورد
    const targetCenterAngle =
      pointerAngle - (winIndex + 0.5) * segSize + jitter;

    // چند دور اضافه
    const extraTurns = 5 + Math.floor(Math.random() * 3); // 5..7 دور
    const final = targetCenterAngle + extraTurns * Math.PI * 2;

    const start = angle;
    const durationMs = 4600;
    const t0 = performance.now();

    if (animRef.current) cancelAnimationFrame(animRef.current);

    const tick = (now: number) => {
      const t = clamp01((now - t0) / durationMs);
      const e = easeOutCubic(t);
      const a = start + (final - start) * e;
      setAngle(a);

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        const settled = final; // زاویه نهایی
        const idx = pickWinnerIndex(settled);
        const w = names[idx];

        setAngle(settled);
        setWinner(w);
        setCounts((prev) => ({ ...prev, [w]: (prev[w] ?? 0) + 1 }));
        setIsSpinning(false);
      }
    };

    animRef.current = requestAnimationFrame(tick);
  }

  function resetCounts() {
    setCounts({});
    setWinner(null);
  }

  // مرتب‌سازی لیست بر اساس تعداد انتخاب
  const scoreboard = useMemo(() => {
    return names
      .map((n) => ({ name: n, count: counts[n] ?? 0 }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fa"));
  }, [names, counts]);

  const winnerCount = winner ? (counts[winner] ?? 0) : 0;

  return (
    <div
      dir="rtl"
      className="min-h-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white font-sans"
    >
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="flex flex-col gap-2 mb-8">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">
            گردونه شانس 🎡
          </h1>
          <p className="text-white/70">
            اسامی را وارد کن، استارت بزن، برنده و تعداد دفعات انتخاب‌شدن هر نفر را ببین.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Wheel */}
          <section className="rounded-3xl bg-white/5 border border-white/10 shadow-xl p-5 md:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="font-bold text-white/90">گردونه</div>
              <div className="text-sm text-white/60">
                تعداد شرکت‌کننده:{" "}
                <span className="text-white/90 font-semibold">
                  {names.length}
                </span>
              </div>
            </div>

            <div className="relative aspect-square w-full max-w-[560px] mx-auto">
              <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-white/10 to-transparent blur-2xl" />
              <div className="relative w-full h-full rounded-[32px] border border-white/10 bg-white/5 overflow-hidden">
                <canvas ref={canvasRef} className="w-full h-full" />
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                onClick={spin}
                disabled={isSpinning || names.length === 0}
                className="flex-1 rounded-2xl px-5 py-3 font-extrabold
                           bg-white text-slate-950 hover:bg-white/90
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSpinning ? "در حال چرخش..." : "استارت"}
              </button>

              <button
                onClick={resetCounts}
                className="rounded-2xl px-5 py-3 font-bold border border-white/15 bg-white/5 hover:bg-white/10"
              >
                ریست شمارنده‌ها
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm text-white/60 mb-1">نتیجه</div>
              {winner ? (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-lg font-black">
                    {winner}{" "}
                    <span className="text-white/70 font-semibold">
                      انتخاب شد
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/10 px-3 py-2">
                    <span className="text-white/70 text-sm">
                      تعداد دفعات انتخاب:
                    </span>
                    <span className="text-white font-extrabold">
                      {winnerCount}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-white/70">هنوز قرعه‌کشی انجام نشده.</div>
              )}
            </div>
          </section>

          {/* Inputs + Scoreboard */}
          <section className="rounded-3xl bg-white/5 border border-white/10 shadow-xl p-5 md:p-6">
            <div className="font-bold text-white/90 mb-3">ورودی اسامی</div>

            <label className="block text-sm text-white/60 mb-2">
              هر خط یک اسم (تکراری‌ها به عنوان یک نفر حساب می‌شوند)
            </label>
            <textarea
              value={rawNames}
              onChange={(e) => setRawNames(e.target.value)}
              placeholder={"مثلاً:\nعلی\nسارا\n..."}
              className="w-full min-h-[160px] rounded-2xl bg-slate-950/40 border border-white/10
                         px-4 py-3 outline-none focus:ring-2 focus:ring-white/20 resize-y"
            />

            <div className="mt-6 flex items-center justify-between">
              <div className="font-bold text-white/90">آمار انتخاب</div>
              <div className="text-sm text-white/60">به‌روزرسانی لحظه‌ای</div>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
              <div className="max-h-[320px] overflow-auto bg-slate-950/30">
                {scoreboard.length === 0 ? (
                  <div className="p-4 text-white/70">هنوز اسمی وارد نشده.</div>
                ) : (
                  <ul className="divide-y divide-white/10">
                    {scoreboard.map((row) => (
                      <li
                        key={row.name}
                        className="flex items-center justify-between px-4 py-3"
                      >
                        <div className="font-semibold">{row.name}</div>
                        <div className="inline-flex items-center gap-2">
                          <span className="text-white/60 text-sm">انتخاب:</span>
                          <span className="font-extrabold">{row.count}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-4 text-xs text-white/50 leading-6">
              نکته: اگر بخواهی می‌توانیم حالت «وزن‌دهی» (شانس بیشتر برای بعضی افراد) یا
              «حذف برنده پس از انتخاب» هم اضافه کنیم.
            </div>
          </section>
        </div>

        <footer className="mt-8 text-center text-white/40 text-xs">
          ساخته‌شده با React + TypeScript + TailwindCSS + Vazirmatn
        </footer>
      </div>
    </div>
  );
}
