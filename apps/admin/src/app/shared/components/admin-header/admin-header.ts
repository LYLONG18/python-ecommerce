import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideExternalLink,
  LucideLogOut,
  LucidePlus,
  LucideSearch,
} from '@lucide/angular';
import { environment } from '../../../../environments/environment';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { AdminAuthService } from '../../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    LucideSearch,
    LucidePlus,
    LucideExternalLink,
    LucideLogOut,
  ],
  template: `
    <header class="border-b border-neutral-200 bg-white">
      <div class="mx-auto grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] max-w-7xl items-center gap-3 py-4 md:py-6 px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-4 md:col-start-2 md:row-start-1">
          <a routerLink="/" aria-label="Pro Fashion admin home">
            <img alt="Pro Fashion" src="/wordmark.svg" class="w-[38vw] max-w-48" width="192" height="27" />
          </a>
        </div>

        <div class="col-span-2 md:col-span-1 md:col-start-1 md:row-start-1 flex items-center gap-4">
          <div
            class="hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] uppercase tracking-wider font-medium text-neutral-600"
            [title]="gatewayOnline() ? 'API Gateway connected' : 'API Gateway unreachable'"
          >
            <span
              [class]="
                'h-2 w-2 rounded-full ' +
                (gatewayOnline() === null
                  ? 'bg-neutral-300'
                  : gatewayOnline()
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-rose-500')
              "
            ></span>
            <span>
              {{ gatewayOnline() === null ? 'Checking...' : gatewayOnline() ? 'Online' : 'Offline' }}
            </span>
          </div>

          <form (ngSubmit)="onSearch()" class="flex flex-1 md:max-w-64 relative">
            <label for="admin-global-search" class="visually-hidden">
              Search orders or products
            </label>
            <svg
              lucideSearch
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400"
              aria-hidden="true"
            ></svg>
            <input
              #searchInput
              id="admin-global-search"
              name="searchQuery"
              type="search"
              spellcheck="false"
              [(ngModel)]="searchQuery"
              placeholder="Search SKU, product or order"
              class="w-full border-b border-neutral-200 pl-9 pr-14 py-1.5 text-xs text-neutral-900 placeholder-neutral-500 focus:border-brand-primary focus:bg-white focus:outline-hidden"
            />
            <kbd class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
              ⌘K
            </kbd>
          </form>
        </div>

        <div class="flex col-start-2 md:col-start-3 row-start-1 items-center justify-end gap-2 sm:gap-3">
          <a
            [href]="storeUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden lg:inline-flex items-center gap-1.5 py-1.5 text-[11px] tracking-wider uppercase font-medium hover:text-brand-primary transition"
          >
            <span>Storefront</span>
            <svg lucideExternalLink class="h-3.5 w-3.5 text-neutral-400" aria-hidden="true"></svg>
          </a>

          <a
            routerLink="/products/new"
            class="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 hover:bg-brand-primary px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold text-white transition-colors"
          >
            <svg lucidePlus class="h-3.5 w-3.5" aria-hidden="true"></svg>
            <span class="hidden sm:inline">Add Product</span>
            <span class="sm:hidden">New</span>
          </a>

          <div class="flex items-center gap-2 border-l border-neutral-200 pl-2 sm:pl-3">
            <div
              class="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-brand-blush text-xs font-bold text-brand-primary"
              [title]="auth.user()?.email || 'Admin'"
            >
              {{ initials() }}
            </div>

            <button
              type="button"
              (click)="auth.logout()"
              class="inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-semibold text-neutral-500 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
              aria-label="Sign out of Admin Console"
              title="Sign out"
            >
              <svg lucideLogOut class="h-4 w-4" aria-hidden="true"></svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class AdminHeaderComponent implements OnInit, OnDestroy {
  protected readonly auth = inject(AdminAuthService);
  private readonly api = inject(AdminApiService);
  private readonly router = inject(Router);

  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly storeUrl = environment.storeUrl;
  protected readonly gatewayOnline = signal<boolean | null>(null);
  protected searchQuery = '';

  private pollTimer: ReturnType<typeof setInterval> | null = null;

  protected readonly initials = computed(() => {
    const u = this.auth.user();
    const label = u?.first_name || u?.username || u?.email || 'A';
    return label.slice(0, 2).toUpperCase();
  });

  ngOnInit(): void {
    void this.checkHealth();
    this.pollTimer = setInterval(() => {
      void this.checkHealth();
    }, 30000);
  }

  @HostListener('window:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInputRef()?.nativeElement.focus();
    }
  }

  protected onSearch(): void {
    const q = this.searchQuery.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith('ORD-') || /^\d{6,}/.test(q)) {
      void this.router.navigate(['/orders'], { queryParams: { search: q } });
    } else {
      void this.router.navigate(['/products'], { queryParams: { search: q } });
    }
    this.searchQuery = '';
  }

  private async checkHealth(): Promise<void> {
    const ok = await this.api.checkGatewayHealth();
    this.gatewayOnline.set(ok);
  }

  ngOnDestroy(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }
}
