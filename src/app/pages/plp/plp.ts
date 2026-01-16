import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-plp',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './plp.html',
  styleUrl: './plp.scss'
})
export class Plp implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private redisSubscription?: Subscription;

  products = signal<any[]>([]);
  total = signal<number>(0);
  loading = signal<boolean>(true);
  currentPage = signal<number>(1);
  categoryId = signal<string>('');

  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      this.categoryId.set(params.get('id') || '');
      await this.loadProducts();
    });

    // Subscribe to Redis toggle changes to refresh data
    this.redisSubscription = this.api.onRedisToggle.subscribe(async () => {
      await this.loadProducts();
    });
  }

  ngOnDestroy() {
    this.redisSubscription?.unsubscribe();
  }

  async loadProducts() {
    this.loading.set(true);
    try {
      const data = await this.api.getProducts(this.currentPage());
      this.products.set(data.products || []);
      this.total.set(data.total || 0);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      this.loading.set(false);
    }
  }

  async changePage(page: number) {
    this.currentPage.set(page);
    await this.loadProducts();
    window.scrollTo(0, 0);
  }

  get totalPages(): number {
    return Math.ceil(this.total() / 24); // Limit is 24 as per API service
  }
}
