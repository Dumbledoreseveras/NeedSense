import { type Product } from "@shared/schema";
import { storage } from "../storage";

export interface RecommendationRequest {
  sessionId: string;
  query?: string;
  category?: string;
  priceRange?: { min: number; max: number };
  features?: string[];
  productType?: string;
  excludeIds?: string[];
}

export async function getProductRecommendations(request: RecommendationRequest): Promise<Product[]> {
  const allProducts = await storage.getAllProducts();
  let filteredProducts = allProducts;

  // Filter by category if specified
  if (request.category) {
    filteredProducts = filteredProducts.filter(product =>
      product.category.toLowerCase() === request.category?.toLowerCase()
    );
  }

  // Filter by price range if specified
  if (request.priceRange) {
    filteredProducts = filteredProducts.filter(product =>
      product.price >= (request.priceRange?.min || 0) &&
      product.price <= (request.priceRange?.max || Infinity)
    );
  }

  // Filter by features if specified
  if (request.features && request.features.length > 0) {
    filteredProducts = filteredProducts.filter(product => {
      const productFeatures = (product.features as string[]) || [];
      return request.features!.some(feature =>
        productFeatures.some(pf => pf.toLowerCase().includes(feature.toLowerCase()))
      );
    });
  }

  // Filter by product type if specified
  if (request.productType) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(request.productType!.toLowerCase()) ||
      product.description.toLowerCase().includes(request.productType!.toLowerCase())
    );
  }

  // Exclude specific products if specified
  if (request.excludeIds && request.excludeIds.length > 0) {
    filteredProducts = filteredProducts.filter(product =>
      !request.excludeIds!.includes(product.id)
    );
  }

  // If we have a text query, perform text search
  if (request.query) {
    const searchResults = await storage.searchProducts(request.query);
    
    // Combine with filtered results, prioritizing search matches
    const searchIds = new Set(searchResults.map(p => p.id));
    const prioritizedProducts = [
      ...searchResults,
      ...filteredProducts.filter(p => !searchIds.has(p.id))
    ];
    
    filteredProducts = prioritizedProducts;
  }

  // Sort by relevance (price ascending for now, can be enhanced with ML scoring)
  filteredProducts.sort((a, b) => a.price - b.price);

  // Return top 6 recommendations
  return filteredProducts.slice(0, 6);
}

export async function getSimilarProducts(productId: string): Promise<Product[]> {
  const product = await storage.getProduct(productId);
  if (!product) return [];

  const allProducts = await storage.getAllProducts();
  
  // Find products in the same category
  const similarProducts = allProducts.filter(p => 
    p.id !== productId && 
    p.category === product.category
  );

  // Sort by price similarity (simple heuristic)
  similarProducts.sort((a, b) => 
    Math.abs(a.price - product.price) - Math.abs(b.price - product.price)
  );

  return similarProducts.slice(0, 4);
}

export function calculateRecommendationScore(product: Product, query: RecommendationRequest): number {
  let score = 0;

  // Category match
  if (query.category && product.category.toLowerCase() === query.category.toLowerCase()) {
    score += 10;
  }

  // Price range fit
  if (query.priceRange) {
    const { min = 0, max = Infinity } = query.priceRange;
    if (product.price >= min && product.price <= max) {
      score += 8;
    }
  }

  // Feature matches
  if (query.features && query.features.length > 0) {
    const productFeatures = (product.features as string[]) || [];
    const matchingFeatures = query.features.filter(feature =>
      productFeatures.some(pf => pf.toLowerCase().includes(feature.toLowerCase()))
    );
    score += matchingFeatures.length * 5;
  }

  // Text query relevance
  if (query.query) {
    const queryLower = query.query.toLowerCase();
    if (product.name.toLowerCase().includes(queryLower)) score += 15;
    if (product.description.toLowerCase().includes(queryLower)) score += 10;
  }

  return score;
}
