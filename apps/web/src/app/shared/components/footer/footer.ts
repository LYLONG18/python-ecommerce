import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="border-t border-border text-center py-10 px-5 text-xs">
      <a routerLink="/" class="inline-block"
        ><img src="/wordmark.svg" width="196" height="28" alt="Pro Fashion home"
      /></a>
      <nav
        aria-label="Footer"
        class="flex flex-wrap justify-center gap-x-10 gap-y-4 my-7 uppercase tracking-widest text-[11px]"
      >
        <a routerLink="/catalog">Collection</a>
        <a routerLink="/wishlist">Wishlist</a>
        <a routerLink="/cart">Shopping bag</a>
        <a routerLink="/profile">My account</a>
        <a routerLink="/tracking">Track order</a>
      </nav>
      <p class="text-ink-soft">© {{ year }} Pro Fashion · Phnom Penh, Cambodia</p>
    </footer>
  `,
  styles: 'a:hover { color: var(--accent-terracotta); }',
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
}
