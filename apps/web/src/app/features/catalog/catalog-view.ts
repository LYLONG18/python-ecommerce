import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Audience, Department, Product, Subcategory } from '@ec/types';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';
import { CatalogFilterDrawerComponent } from './catalog-filter-drawer';

@Component({
  selector: 'app-catalog-view',
  standalone: true,
  imports: [CatalogFilterDrawerComponent, ProductCardComponent],
  template: `
    <section id="catalog">
      <div>
        <app-catalog-filter-drawer
          [selectedAudience]="selectedAudience()"
          [selectedDepartment]="selectedDepartment()"
          [selectedSubcategory]="selectedSubcategory()"
          [searchQuery]="searchQuery()"
          [sortBy]="sortBy()"
          [filteredCount]="filteredAndSortedProducts().length"
          [totalCount]="initialProducts().length"
          (audienceChange)="onAudienceChange($event)"
          (departmentChange)="selectedDepartment.set($event)"
          (subcategoryChange)="selectedSubcategory.set($event)"
          (searchChange)="searchQuery.set($event)"
          (sortChange)="sortBy.set($event)"
          (resetFilters)="handleResetFilters()"
        />

        <div class="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4">
          @for (product of filteredAndSortedProducts(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>

        @if (filteredAndSortedProducts().length === 0) {
          <div class="py-20 text-center border border-border bg-paper/60 mt-8">
            <p class="type-display text-lg text-ink">No matching silhouettes found</p>
            <p class="text-xs text-ink-soft mt-1">No items match your filter criteria.</p>
            <button
              type="button"
              (click)="handleResetFilters()"
              class="type-label mt-5 px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest hover:bg-ink-soft transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        }
      </div>
    </section>
  `,
})
export class CatalogViewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly initialProducts = input.required<Product[]>();

  protected readonly searchQuery = signal('');
  protected readonly selectedAudience = signal<Audience>('all');
  protected readonly selectedDepartment = signal<Department>('all');
  protected readonly selectedSubcategory = signal<Subcategory>('all');
  protected readonly sortBy = signal<'featured' | 'price-asc' | 'price-desc'>('featured');

  protected readonly filteredAndSortedProducts = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const aud = this.selectedAudience();
    const dept = this.selectedDepartment();
    const sub = this.selectedSubcategory();
    const sort = this.sortBy();

    const filtered = this.initialProducts().filter((product) => {
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        (product.category && product.category.toLowerCase().includes(query)) ||
        (product.fabric && product.fabric.toLowerCase().includes(query)) ||
        (product.subcategory && product.subcategory.toLowerCase().includes(query));

      const matchesAudience =
        aud === 'all' || product.audience === aud || product.audience === 'unisex';

      const matchesDepartment = dept === 'all' || product.department === dept;
      const matchesSubcategory = sub === 'all' || product.subcategory === sub;

      return matchesSearch && matchesAudience && matchesDepartment && matchesSubcategory;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return a.id - b.id;
    });
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const aud = params.get('audience');
      const dept = params.get('dept') || params.get('department');
      const sub = params.get('subcategory');
      const q = params.get('q') || params.get('search');
      const sort = params.get('sort');

      this.selectedAudience.set(
        aud && ['all', 'men', 'women', 'kids', 'unisex'].includes(aud)
          ? (aud as Audience)
          : 'all',
      );
      this.selectedDepartment.set(
        dept && ['all', 'clothes', 'shoes', 'accessories'].includes(dept)
          ? (dept as Department)
          : 'all',
      );
      this.selectedSubcategory.set((sub as Subcategory) || 'all');
      this.searchQuery.set(q || '');
      this.sortBy.set(
        sort === 'price-asc' || sort === 'price-desc' || sort === 'featured' ? sort : 'featured',
      );
    });
  }

  protected onAudienceChange(aud: Audience): void {
    this.selectedAudience.set(aud);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { audience: aud === 'all' ? null : aud },
      queryParamsHandling: 'merge',
    });
  }

  protected handleResetFilters(): void {
    this.searchQuery.set('');
    this.selectedAudience.set('all');
    this.selectedDepartment.set('all');
    this.selectedSubcategory.set('all');
    this.sortBy.set('featured');
    void this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }
}
