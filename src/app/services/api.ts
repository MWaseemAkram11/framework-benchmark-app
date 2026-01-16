import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly PDP_URL = 'https://admin.box.co.uk/api-buster/product-detail-page';
  private readonly PLP_URL = 'https://admin.box.co.uk/api-buster/products';

  constructor(private http: HttpClient) { }

  redisEnabled = new BehaviorSubject<boolean>(false);
  // Observable to notify components when Redis state changes
  onRedisToggle = new BehaviorSubject<boolean>(false);

  toggleRedis(enabled: boolean) {
    this.redisEnabled.next(enabled);
    // Emit event to trigger data refresh in components
    this.onRedisToggle.next(enabled);
  }

  async getProducts(page: number = 1, limit: number = 24): Promise<any> {
    const params: any = {
      category_id: '55873',
      page: page.toString(),
      limit: limit.toString(),
      showBy: 'price',
      sort_by: 'desc',
      priceRange: '0_905'
    };

    if (this.redisEnabled.value) {
      params['use_redis'] = 'true';
    }

    return await lastValueFrom(this.http.get(this.PLP_URL, { params }));
  }

  async getProductDetail(id: number | string): Promise<any> {
    const params: any = { id: id.toString() };
    if (this.redisEnabled.value) {
      params['use_redis'] = 'true';
    }
    return await lastValueFrom(this.http.get(this.PDP_URL, { params }));
  }

  async getCategories(): Promise<any[]> {
    try {
      // Fetch products from the PLP endpoint (using default parameters)
      const data = await this.getProducts(1, 100); // Fetch enough to get a good spread

      if (!data || !data.products) return [];

      const categoriesMap = new Map<string, any>();

      data.products.forEach((product: any) => {
        if (product.attributes && product.attributes.category_names) {
          // Split category names string "Accessories,BoxLtd,..."
          const cats = product.attributes.category_names.split(',').map((c: string) => c.trim());

          cats.forEach((catName: string) => {
            // Filter out internal/utility categories if needed, or just keep them all.
            // For now, we'll exclude some obvious generic ones if we want, but let's just 
            // capture unique ones with the first image found.
            if (!categoriesMap.has(catName) && catName !== 'BoxLtd' && catName !== 'Klarna Pay in 3' && catName !== 'Paypal Finance' && catName !== 'Paypal pay in 3') {
              categoriesMap.set(catName, {
                id: product.attributes.fivetech_sku || product.id, // Use SKU or ID as a placeholder link
                name: catName,
                image: product.attributes.thumbnail || product.attributes.small_image || product.attributes.image
              });
            }
          });
        }
      });

      // Convert map to array and take top 5-10
      return Array.from(categoriesMap.values()).slice(0, 8);
    } catch (error) {
      console.error('Failed to fetch categories dynamically', error);
      return [];
    }
  }
}
