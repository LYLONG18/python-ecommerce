import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header class="border-b border-border bg-white uppercase">
      <div
        class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-5 md:grid md:grid-cols-[1fr_auto_1fr] md:px-8 md:py-7 text-[11px]"
      >
        <div class="hidden md:block tracking-wider">
          Phnom Penh <span class="mx-2 text-rose-tint">/</span> USD
        </div>
        <a routerLink="/" aria-label="Pro Fashion home"
          ><img
            class="w-[37vw] max-w-52"
            src="/wordmark.svg"
            width="208"
            height="29"
            alt="Pro Fashion"
        /></a>
        <div class="flex items-center justify-end gap-3 lg:gap-5">
          <a
            [routerLink]="auth.user() ? '/profile' : '/login'"
            aria-label="My account"
            class="flex items-center"
          >
            <svg class="md:hidden" viewBox="0 0 24 24">
              <circle cx="12" cy="7" r="4" />
              <path d="M4 22a8 8 0 0 1 16 0" />
            </svg>
            <span class="hidden md:inline">{{
              auth.user() ? 'My account' : 'Login / Register'
            }}</span>
          </a>
          <button
            class="flex items-center uppercase"
            (click)="wishlist.openDrawer()"
            [attr.aria-label]="'Wishlist, ' + wishlist.itemCount() + ' items'"
          >
            <svg class="xl:hidden" viewBox="0 0 24 24">
              <path d="M12 21 3 12C-2 5 6 0 12 6 18 0 26 5 21 12Z" />
            </svg>
            <span class="hidden xl:inline">Wish list ({{ wishlist.itemCount() }})</span>
          </button>
          <button aria-label="Search catalog" (click)="search.showModal(); query.focus()">
            <svg viewBox="0 0 24 24">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 7 7" />
            </svg>
          </button>
          <button
            class="relative mr-2 text-terracotta"
            (click)="cart.openDrawer()"
            [attr.aria-label]="'Shopping bag, ' + cart.itemCount() + ' items'"
          >
            <svg viewBox="0 0 24 24"><path d="M4 8h16l2 14H2ZM8 10V6a4 4 0 0 1 8 0v4" /></svg>
            <span
              class="absolute -right-2 -bottom-2 rounded-full min-w-4 px-1 bg-rose-tint text-ink text-[10px] leading-4"
              >{{ cart.itemCount() }}</span
            >
          </button>
        </div>
      </div>
      <nav aria-label="Main" class="border-t border-border">
        <div
          class="mx-auto flex max-w-6xl items-center justify-between gap-2 whitespace-nowrap px-3 text-[clamp(9px,2.65vw,11px)] font-medium tracking-wider sm:px-10 md:text-xs"
        >
          <a class="hidden sm:block" routerLink="/">Home</a>
          <a routerLink="/catalog" [queryParams]="{ audience: 'men' }">Men</a>
          <a routerLink="/catalog" [queryParams]="{ audience: 'women' }">Women</a>
          <a routerLink="/catalog" [queryParams]="{ dept: 'shoes' }">Shoes</a>
          <a routerLink="/catalog" [queryParams]="{ dept: 'accessories' }">Accessories</a>
          <a routerLink="/catalog">Shop all</a>
          <a class="hidden sm:block" routerLink="/tracking">Track order</a>
        </div>
      </nav>
      <dialog #search class="m-auto w-[92vw] max-w-lg p-6" aria-label="Search catalog">
        <form method="dialog" class="flex gap-4 items-center" (submit)="find(query.value)">
          <input
            #query
            class="min-w-0 flex-1 border-b py-2 normal-case"
            type="search"
            placeholder="Search the collection"
            aria-label="Search products"
          />
          <button class="text-sm font-semibold">Search</button>
          <button type="button" (click)="search.close()" aria-label="Close" class="text-xl">
            ×
          </button>
        </form>
      </dialog>
    </header>
  `,
  styles: `
    svg {
      width: 21px;
      height: 21px;
      stroke: currentColor;
      stroke-width: 1.6;
      fill: none;
    }
    nav a {
      padding: 14px 0;
    }
    a:hover,
    button:hover {
      color: var(--accent-terracotta);
    }
  `,
})
export class HeaderComponent {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly wishlist = inject(WishlistService);
  private readonly router = inject(Router);

  protected find(value: string) {
    const q = value.trim();
    if (q) void this.router.navigate(['/catalog'], { queryParams: { q } });
  }
}
