import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Pro Fashion — New Arrivals',
    loadComponent: () =>
      import('./features/home/home-page').then((m) => m.HomePageComponent),
  },
  {
    path: 'catalog',
    title: 'Store Catalog | Pro Fashion',
    loadComponent: () =>
      import('./features/catalog/catalog-page').then((m) => m.CatalogPageComponent),
  },
  {
    path: 'products/:id',
    title: 'Product Details | Pro Fashion',
    loadComponent: () =>
      import('./features/product-detail/product-detail-page').then(
        (m) => m.ProductDetailPageComponent,
      ),
  },
  {
    path: 'cart',
    title: 'Shopping Bag | Pro Fashion',
    loadComponent: () =>
      import('./features/cart/cart-page').then((m) => m.CartPageComponent),
  },
  {
    path: 'wishlist',
    title: 'Curated Wishlist | Pro Fashion',
    loadComponent: () =>
      import('./features/wishlist/wishlist-page').then((m) => m.WishlistPageComponent),
  },
  {
    path: 'checkout',
    title: 'Express Checkout | Pro Fashion',
    loadComponent: () =>
      import('./features/checkout/checkout-page').then((m) => m.CheckoutPageComponent),
  },
  {
    path: 'invoice/:orderId',
    title: 'Tax Invoice & Receipt | Pro Fashion',
    loadComponent: () =>
      import('./features/invoice/invoice-page').then((m) => m.InvoicePageComponent),
  },
  {
    path: 'login',
    title: 'Member Sign In | Pro Fashion',
    loadComponent: () =>
      import('./features/login/login-page').then((m) => m.LoginPageComponent),
  },
  {
    path: 'auth/callback/google',
    title: 'Google Verification | Pro Fashion',
    loadComponent: () =>
      import('./features/google-callback/google-callback-page').then(
        (m) => m.GoogleCallbackPageComponent,
      ),
  },
  {
    path: 'profile',
    title: 'Member Profile | Pro Fashion',
    loadComponent: () =>
      import('./features/profile/profile-page').then((m) => m.ProfilePageComponent),
  },
  {
    path: 'tracking',
    title: 'Track Your Parcel | Pro Fashion',
    loadComponent: () =>
      import('./features/tracking/tracking-search-page').then(
        (m) => m.TrackingSearchPageComponent,
      ),
  },
  {
    path: 'tracking/:trackingNumber',
    title: 'Live Shipment Tracking | Pro Fashion',
    loadComponent: () =>
      import('./features/tracking/tracking-detail-page').then(
        (m) => m.TrackingDetailPageComponent,
      ),
  },
  {
    path: 'rider/:trackingNumber',
    title: 'Rider Dispatch Telemetry | Pro Fashion',
    loadComponent: () =>
      import('./features/rider/rider-tracking-page').then(
        (m) => m.RiderTrackingPageComponent,
      ),
  },
  {
    path: '**',
    title: 'Page Not Found | Pro Fashion',
    loadComponent: () =>
      import('./features/not-found/not-found-page').then((m) => m.NotFoundPageComponent),
  },
];
