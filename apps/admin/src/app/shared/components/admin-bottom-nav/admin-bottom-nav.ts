import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBoxes,
  LucideLayoutDashboard,
  LucideShirt,
  LucideShoppingBag,
  LucideTruck,
} from '@lucide/angular';

@Component({
  selector: 'app-admin-bottom-nav',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideLayoutDashboard,
    LucideShoppingBag,
    LucideTruck,
    LucideShirt,
    LucideBoxes,
  ],
  styles: `
    a {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: .6rem;
      padding: .95rem 0;
      font-size: .75rem;
      font-weight: 500;
      letter-spacing: .1em;
      text-transform: uppercase;
    }
    .active, a:hover { color: var(--color-brand-primary); }
    .active { box-shadow: inset 0 -3px var(--color-brand-pink); }
    @media (min-width: 48rem) {
      svg { display: none; }
    }
    @media (max-width: 47.999rem) {
      a { flex-direction: column; gap: .3rem; padding: .75rem 0; font-size: .625rem; letter-spacing: 0; text-transform: none; }
      .active { background: var(--color-brand-blush); }
      nav { padding-bottom: env(safe-area-inset-bottom); }
    }
  `,
  template: `
    <nav
      aria-label="Admin primary navigation"
      class="fixed inset-x-0 bottom-0 z-40 bg-white border-y border-neutral-200 md:static md:border-t-0"
    >
      <ul class="mx-auto grid grid-cols-5 max-w-5xl">
        <li>
          <a
            routerLink="/"
            routerLinkActive="active" ariaCurrentWhenActive="page"
            [routerLinkActiveOptions]="{ exact: true }"
          >
            <svg lucideLayoutDashboard class="h-4 w-4 shrink-0" aria-hidden="true"></svg>
            <span>Overview</span>
          </a>
        </li>

        <li>
          <a
            routerLink="/orders"
            routerLinkActive="active" ariaCurrentWhenActive="page"
          >
            <svg lucideShoppingBag class="h-4 w-4 shrink-0" aria-hidden="true"></svg>
            <span>Orders</span>
          </a>
        </li>

        <li>
          <a
            routerLink="/dispatch"
            routerLinkActive="active" ariaCurrentWhenActive="page"
          >
            <svg lucideTruck class="h-4 w-4 shrink-0" aria-hidden="true"></svg>
            <span>Dispatch</span>
          </a>
        </li>

        <li>
          <a
            routerLink="/products"
            routerLinkActive="active" ariaCurrentWhenActive="page"
          >
            <svg lucideShirt class="h-4 w-4 shrink-0" aria-hidden="true"></svg>
            <span>Products</span>
          </a>
        </li>

        <li>
          <a
            routerLink="/inventory"
            routerLinkActive="active" ariaCurrentWhenActive="page"
          >
            <svg lucideBoxes class="h-4 w-4 shrink-0" aria-hidden="true"></svg>
            <span>Inventory</span>
          </a>
        </li>
      </ul>
    </nav>
  `,
})
export class AdminBottomNavComponent {}
