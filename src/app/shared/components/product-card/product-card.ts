import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models';
import { PricePipe } from '../../pipes/price.pipe';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CurrencyPipe, PricePipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly product = input.required<Product>();
}
