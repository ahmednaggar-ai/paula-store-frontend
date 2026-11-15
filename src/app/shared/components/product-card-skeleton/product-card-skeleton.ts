import { Component } from '@angular/core';

@Component({
  selector: 'app-product-card-skeleton',
  templateUrl: './product-card-skeleton.html',
  styleUrl: './product-card-skeleton.scss',
  host: {
    'aria-hidden': 'true',
  },
})
export class ProductCardSkeleton {}
