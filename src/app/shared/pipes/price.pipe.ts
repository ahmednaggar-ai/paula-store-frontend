import { Pipe, PipeTransform } from '@angular/core';
import {
  STORE_CURRENCY_CODE,
  STORE_CURRENCY_LOCALE,
} from '../../core/constants/currency';
import { discountedPrice } from '../../core/data/mock-data';

@Pipe({ name: 'price', standalone: true })
export class PricePipe implements PipeTransform {
  transform(price: number, discountPercent = 0): string {
    const value = discountedPrice(price, discountPercent);
    return new Intl.NumberFormat(STORE_CURRENCY_LOCALE, {
      style: 'currency',
      currency: STORE_CURRENCY_CODE,
    }).format(value);
  }
}
