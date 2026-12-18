import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router';
import { api } from '../../shared/api/client';
import { useCart } from '../../shared/cart/useCart';
import { formatPrice } from '../../shared/lib/format-price';
import { Button, Rating, Skeleton } from '../../shared/ui';

export function ProductDetail() {
  const { id = '' } = useParams();
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const { data: product, isPending, isError } = useQuery({
    queryKey: ['products', id],
    queryFn: () => api.getProduct(id),
  });

  if (isError) {
    return <p role="alert">Could not load this product.</p>;
  }

  if (isPending) {
    return (
      <section className="product-detail">
        <Skeleton width="60%" height="2rem" />
        <Skeleton width="30%" />
        <Skeleton height="4rem" />
      </section>
    );
  }

  const isAvailable = product.status === 'active';

  function addToCart({ id: productId, title, priceCents }: { id: string; title: string; priceCents: number }) {
    cart.add({ productId, title, priceCents });
    setAdded(true);
  }

  return (
    <article className="product-detail">
      <h1>{product.title}</h1>
      <div className="product-detail__seller">
        <span>Seller</span>
        <Rating value={product.sellerRating} />
      </div>
      <p>{product.description}</p>
      <p className="product-detail__price">{formatPrice(product.priceCents)}</p>
      <Button disabled={!isAvailable} onClick={() => addToCart(product)}>
        {isAvailable ? 'Add to cart' : 'Unavailable'}
      </Button>
      {added && <p role="status">Added to cart.</p>}
    </article>
  );
}
