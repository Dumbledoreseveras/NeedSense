import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="product-card bg-card rounded-lg shadow-lg overflow-hidden transition-transform hover:transform hover:-translate-y-1 duration-200" data-testid={`product-card-${product.id}`}>
      <img 
        src={product.imageUrl} 
        alt={product.name} 
        className="w-full h-48 object-cover" 
        data-testid={`product-image-${product.id}`}
      />
      <div className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-2" data-testid={`product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-muted-foreground mb-4" data-testid={`product-description-${product.id}`}>
          {product.description}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-primary" data-testid={`product-price-${product.id}`}>
            ${product.price}
          </span>
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90" data-testid={`button-add-cart-${product.id}`}>
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}
