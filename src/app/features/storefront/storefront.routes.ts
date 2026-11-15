import { Routes } from '@angular/router';

export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../layouts/storefront-layout/storefront-layout').then(
        (m) => m.StorefrontLayout,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'shop',
        loadComponent: () =>
          import('./products/products.page').then((m) => m.ProductsPage),
      },
      {
        path: 'shop/:id',
        loadComponent: () =>
          import('./product-details/product-details.page').then(
            (m) => m.ProductDetailsPage,
          ),
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./cart/cart.page').then((m) => m.CartPage),
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./checkout/checkout.page').then((m) => m.CheckoutPage),
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./about/about.page').then((m) => m.AboutPage),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./contact/contact.page').then((m) => m.ContactPage),
      },
      {
        path: 'faq',
        loadComponent: () =>
          import('./faq/faq.page').then((m) => m.FaqPage),
      },
      {
        path: 'track-order',
        loadComponent: () =>
          import('./order-tracking/order-tracking.page').then(
            (m) => m.OrderTrackingPage,
          ),
      },
    ],
  },
];
