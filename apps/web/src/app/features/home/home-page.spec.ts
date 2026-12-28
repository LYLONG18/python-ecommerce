import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePageComponent } from './home-page';

describe('Storefront collections', () => {
  it('loads all pages, prioritizes featured items and changes selections', async () => {
    TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(HomePageComponent);
    const root: HTMLElement = fixture.nativeElement;
    const product = (id: number) => ({
      id,
      title: 'Product ' + id,
      price: id === 3 ? 1 : 20,
      is_featured: id === 2,
      thumbnail: '/collection/ctrl-jeans.webp',
    });
    fixture.detectChanges();
    http
      .expectOne((req) => req.url.endsWith('/catalog/products/'))
      .flush({
        results: [5, 4, 3].map(product),
        next: 'http://product-service:8000/api/v1/catalog/products/?page=2',
      });
    await Promise.resolve();
    http
      .expectOne((req) => req.params.get('page') === '2' && !req.url.includes('product-service'))
      .flush({ results: [2, 1].map(product), next: null });
    await fixture.whenStable();
    fixture.detectChanges();
    const first = () => root.querySelector('app-product-card img')?.getAttribute('alt');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(first()).toBe('Product 2');
    });
    for (const [title, expected] of [
      ['Latest', 'Product 5'],
      ['Best price', 'Product 3'],
    ]) {
      const button = [...root.querySelectorAll('button')].find(
        (b) => b.textContent.trim() === title,
      );
      button?.click();
      fixture.detectChanges();
      expect(first()).toBe(expected);
    }
    root.querySelector<HTMLButtonElement>('button[aria-label="Next products"]')?.click();
    fixture.detectChanges();
    expect(first()).toBe('Product 5');
    http.verify();
  });
});
