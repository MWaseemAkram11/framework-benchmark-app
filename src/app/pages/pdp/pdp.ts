import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pdp',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pdp.html',
  styleUrl: './pdp.scss'
})
export class Pdp implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private redisSubscription?: Subscription;
  private currentProductId?: string;

  product = signal<any>(null);
  loading = signal<boolean>(true);

  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      const id = params.get('id');
      if (id) {
        this.currentProductId = id;
        await this.loadProduct(id);
      }
    });

    // Subscribe to Redis toggle changes to refresh data
    this.redisSubscription = this.api.onRedisToggle.subscribe(async () => {
      if (this.currentProductId) {
        await this.loadProduct(this.currentProductId);
      }
    });
  }

  ngOnDestroy() {
    this.redisSubscription?.unsubscribe();
  }

  async loadProduct(id: string) {
    this.loading.set(true);
    try {
      const response = await this.api.getProductDetail(id);
      console.log('PDP API Response:', response); // Debug log

      if (response && response.products && response.products.length > 0) {
        const productData = response.products[0];
        console.log('Product Data:', productData); // Debug log
        this.product.set(productData);
      } else {
        console.error('No product data found in response');
      }
    } catch (err) {
      console.error('Failed to load product', err);
    } finally {
      this.loading.set(false);
    }
  }

  parseHighlights(jsonString: string): string[] {
    if (!jsonString) return [];

    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        return parsed.map((item: any) => {
          if (Array.isArray(item)) return item[0];
          if (typeof item === 'string') return item;
          return item?.text || item?.value || '';
        }).filter((i: any) => i);
      }
      return [];
    } catch (e) {
      console.error('Failed to parse highlights:', e);
      return [];
    }
  }

  // Helper to get description
  getDescription(): string {
    const p = this.product();
    if (!p) return '';

    // Try various description fields
    return p.attributes?.description ||
      p.attributes?.short_description ||
      p.description ||
      p.short_description ||
      '';
  }

  // Helper to check if highlights exist
  hasHighlights(): boolean {
    const p = this.product();
    return !!(p?.attributes?.listing_highlights_section);
  }
}
