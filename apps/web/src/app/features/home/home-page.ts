import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '@ec/types';
import { ApiService } from '../../core/services/api.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, ProductCardComponent],
  styleUrl: './home-page.css',
  template: `
    <section class="campaign">
      <img src="/images/campaign.png" fetchpriority="high" alt="" />
      <div>
        <p class="uppercase tracking-[.16em]">New arrivals</p>
        <h1>Summer at<br />Pro<span>Fashion</span></h1>
        <p class="intro">
          Bold prints, bright accessories and easy layers for sunny days in Phnom Penh.
        </p>
        <a class="shop" routerLink="/catalog">Shop now</a>
      </div>
    </section>
    <nav class="collections" aria-label="Collections">
      <a routerLink="/catalog" [queryParams]="{ audience: 'women' }"
        ><span>Women's<small>Collection</small></span></a
      >
      <a routerLink="/catalog" [queryParams]="{ audience: 'men' }"
        ><span>Men's<small>Collection</small></span></a
      >
      <a routerLink="/catalog" [queryParams]="{ dept: 'accessories' }"
        ><span><small>Accessories</small>Finishing<br />touches</span></a
      >
    </nav>

    <section class="products" id="pieces">
      <h2>Featured products</h2>
      <div class="flex items-center justify-center gap-5 sm:gap-8">
        @for (filter of filters; track filter) {
          <button
            [attr.aria-pressed]="selected() === filter"
            (click)="selected.set(filter); offset.set(0)"
          >
            {{ filter }}
          </button>
        }
      </div>
      @if (loading()) {
        <p role="status">Loading the collection…</p>
      } @else if (featured().length) {
        @if (featured().length > 4) {
          <div class="controls">
            <button aria-label="Previous products" (click)="slide(-1)">‹</button>
            <button aria-label="Next products" (click)="slide(1)">›</button>
          </div>
        }
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6" aria-live="polite">
          @for (product of visibleProducts(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      } @else {
        <p role="status">
          No products available right now. <button (click)="load()">Retry</button>
        </p>
      }
    </section>

    <section class="editorial" aria-label="Style inspiration">
      <a routerLink="/catalog" [queryParams]="{ dept: 'clothes' }">
        <div class="street"></div>
        <div class="flex justify-between items-center px-6 py-5">
          <strong>City layers</strong><span class="shop">Shop now</span>
        </div>
      </a>
      <a class="weekend" routerLink="/catalog" [queryParams]="{ subcategory: 'tshirt' }">
        <small>Off duty</small><strong>Weekend tees</strong><span class="shop">Shop now</span>
      </a>
    </section>
    @if (more().length) {
      <section class="products">
        <h2>More to explore</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
          @for (product of more(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
        <a class="shop mt-6" routerLink="/catalog">Shop all</a>
      </section>
    }
  `,
})
export class HomePageComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly filters = ['Featured', 'Latest', 'Best price'] as const;
  protected readonly selected = signal<(typeof this.filters)[number]>('Featured');
  protected readonly offset = signal(0);
  protected readonly featured = computed(() => {
    const items = [...this.products()];
    if (this.selected() === 'Latest') return items.sort((a, b) => b.id - a.id);
    if (this.selected() === 'Best price') return items.sort((a, b) => a.price - b.price);
    return items.sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured));
  });
  protected readonly visibleProducts = computed(() => {
    const items = this.featured();
    return items.slice(this.offset()).concat(items.slice(0, this.offset())).slice(0, 4);
  });
  protected readonly more = computed(() =>
    this.products()
      .filter((p) => !this.visibleProducts().includes(p))
      .slice(0, 4),
  );

  protected slide(step: number) {
    const count = this.featured().length;
    this.offset.update((i) => (i + step + count) % count);
  }

  ngOnInit() {
    void this.load();
  }

  protected async load() {
    this.loading.set(true);
    this.products.set(await this.api.fetchCatalogProducts());
    this.loading.set(false);
  }
}
