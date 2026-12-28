import { CurrencyPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { LucideActivity } from '@lucide/angular';

interface TrajectoryPoint {
  label: string;
  revenue: number;
  orders: number;
}

const DATA_BY_RANGE: Record<'7D' | '30D' | '90D', TrajectoryPoint[]> = {
  '7D': [
    { label: 'Mon', revenue: 640, orders: 8 },
    { label: 'Tue', revenue: 890, orders: 12 },
    { label: 'Wed', revenue: 750, orders: 10 },
    { label: 'Thu', revenue: 1120, orders: 15 },
    { label: 'Fri', revenue: 1380, orders: 18 },
    { label: 'Sat', revenue: 1640, orders: 22 },
    { label: 'Sun', revenue: 1490, orders: 19 },
  ],
  '30D': [
    { label: 'Wk 1', revenue: 3250, orders: 42 },
    { label: 'Wk 2', revenue: 4180, orders: 56 },
    { label: 'Wk 3', revenue: 3890, orders: 51 },
    { label: 'Wk 4', revenue: 5140, orders: 68 },
  ],
  '90D': [
    { label: 'Month 1', revenue: 12450, orders: 162 },
    { label: 'Month 2', revenue: 14820, orders: 195 },
    { label: 'Month 3', revenue: 17390, orders: 224 },
  ],
};

@Component({
  selector: 'app-sales-trajectory-chart',
  standalone: true,
  imports: [CurrencyPipe, LucideActivity],
  template: `
    <section
      aria-labelledby="trajectory-chart-heading"
      class="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6 shadow-xs"
    >
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-100 pb-4">
        <div>
          <div class="flex items-center gap-2">
            <svg lucideActivity class="h-4 w-4 text-brand-primary" aria-hidden="true"></svg>
            <h2 id="trajectory-chart-heading" class="text-sm font-bold text-neutral-900">
              Sales by period
            </h2>
          </div>
          <p class="mt-0.5 text-xs text-neutral-500">
            Sample data. Select a point to explore sales and order counts.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex bg-brand-blush p-1 text-xs">
            @for (r of ranges; track r) {
              <button
                type="button"
                (click)="setRange(r)"
                [attr.aria-pressed]="range() === r"
                [class]="
                  'rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ' +
                  (range() === r
                    ? 'bg-brand-ink text-white'
                    : 'text-neutral-500 hover:text-neutral-900')
                "
              >
                {{ r }}
              </button>
            }
          </div>


        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-9 relative">
          <svg
            [attr.viewBox]="'0 0 ' + svgWidth + ' ' + svgHeight"
            class="w-full h-auto overflow-visible"
            role="group"
            aria-label="Sample sales by period"
          >
            <defs>
              <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--color-brand-pink)" stop-opacity="0.6" />
                <stop offset="100%" stop-color="var(--color-brand-pink)" stop-opacity="0.0" />
              </linearGradient>
            </defs>

            @for (lineY of gridLines; track lineY) {
              <line
                [attr.x1]="padX"
                [attr.y1]="lineY"
                [attr.x2]="svgWidth - padX"
                [attr.y2]="lineY"
                stroke="var(--color-neutral-200)"
                stroke-width="1"
                stroke-dasharray="3 3"
              />
            }

            <path [attr.d]="areaPath()" fill="url(#salesGrad)" />
            <path
              [attr.d]="linePath()"
              fill="none"
              stroke="var(--color-brand-primary)"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            @for (pt of plotPoints(); track pt.label; let i = $index) {
              <g>
                <circle
                  [attr.cx]="pt.x"
                  [attr.cy]="pt.y"
                  [attr.r]="activeIdx() === i ? 6 : 4"
                  [attr.fill]="activeIdx() === i ? 'var(--color-brand-primary)' : '#FFFFFF'"
                  stroke="var(--color-brand-primary)"
                  stroke-width="2.5"
                  class="cursor-pointer transition-all"
                  tabindex="0"
                  role="button"
                  [attr.aria-label]="pt.label + ', ' + pt.revenue + ' USD, ' + pt.orders + ' orders'"
                  (focus)="activeIdx.set(i)"
                  (keydown.enter)="activeIdx.set(i)"
                  (keydown.space)="$event.preventDefault(); activeIdx.set(i)"
                  (mouseenter)="activeIdx.set(i)"
                  (click)="activeIdx.set(i)"
                />
                <text
                  [attr.x]="pt.x"
                  [attr.y]="svgHeight - 6"
                  text-anchor="middle"
                  class="fill-neutral-600 text-[14px] font-medium"
                >
                  {{ pt.label }}
                </text>
              </g>
            }
          </svg>
        </div>

        <div class="lg:col-span-3 border-l-2 border-brand-pink bg-brand-blush p-4 space-y-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-brand-primary block">
              Selected period
            </span>
            <p class="text-sm font-bold text-neutral-900 mt-0.5">{{ selectedPoint().label }}</p>
          </div>
          <div class="border-t border-neutral-200/70 pt-3">
            <span class="text-[11px] text-neutral-500 block">Gross revenue</span>
            <p class="text-xl font-bold font-mono text-brand-primary">
              {{ selectedPoint().revenue | currency: 'USD' : 'symbol' : '1.0-0' }}
            </p>
          </div>
          <div class="border-t border-neutral-200/70 pt-3 flex items-center justify-between text-xs">
            <span class="text-neutral-500">Orders</span>
            <span class="font-bold font-mono text-neutral-900">{{ selectedPoint().orders }}</span>
          </div>
          <div class="border-t border-neutral-200/70 pt-3 flex items-center justify-between text-xs">
            <span class="text-neutral-500">Average order</span>
            <span class="font-bold font-mono text-neutral-900">
              {{ selectedPoint().revenue / selectedPoint().orders | currency: 'USD' : 'symbol' : '1.2-2' }}
            </span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SalesTrajectoryChartComponent {
  protected readonly ranges: ReadonlyArray<'7D' | '30D' | '90D'> = ['7D', '30D', '90D'];
  protected readonly range = signal<'7D' | '30D' | '90D'>('7D');
  protected readonly activeIdx = signal(5);

  protected readonly svgWidth = 720;
  protected readonly svgHeight = 200;
  protected readonly padX = 32;
  protected readonly padTop = 20;
  protected readonly padBottom = 28;
  protected readonly gridLines = [30, 75, 120, 165];

  protected readonly series = computed(() => DATA_BY_RANGE[this.range()]);

  protected readonly plotPoints = computed(() => {
    const pts = this.series();
    const maxRev = Math.max(...pts.map((p) => p.revenue), 1);
    const minRev = Math.min(...pts.map((p) => p.revenue)) * 0.7;
    const usableW = this.svgWidth - this.padX * 2;
    const usableH = this.svgHeight - this.padTop - this.padBottom;

    return pts.map((pt, idx) => {
      const x = pts.length === 1 ? this.padX + usableW / 2 : this.padX + (usableW * idx) / (pts.length - 1);
      const ratio = (pt.revenue - minRev) / Math.max(1, maxRev - minRev);
      const y = this.svgHeight - this.padBottom - ratio * usableH;
      return { ...pt, x, y };
    });
  });

  protected readonly linePath = computed(() =>
    this.plotPoints()
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' '),
  );

  protected readonly areaPath = computed(() => {
    const pts = this.plotPoints();
    if (pts.length === 0) return '';
    const base = this.svgHeight - this.padBottom;
    const first = pts[0];
    const last = pts[pts.length - 1];
    return `${this.linePath()} L ${last.x.toFixed(1)} ${base} L ${first.x.toFixed(1)} ${base} Z`;
  });

  protected readonly selectedPoint = computed(() => {
    const pts = this.series();
    const idx = Math.min(this.activeIdx(), pts.length - 1);
    return pts[Math.max(0, idx)];
  });

  protected setRange(next: '7D' | '30D' | '90D'): void {
    this.range.set(next);
    this.activeIdx.set(DATA_BY_RANGE[next].length - 1);
  }
}
