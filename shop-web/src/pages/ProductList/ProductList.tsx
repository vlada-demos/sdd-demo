import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../shared/api/client';
import { formatPrice } from '../../shared/lib/format-price';
import { Pagination, Skeleton } from '../../shared/ui';

const PAGE_SIZE = 12;

export function ProductList() {
  const [cursors, setCursors] = useState<string[]>([]);
  const cursor = cursors.at(-1);
  const { data, isPending, isError, isPlaceholderData } = useQuery({
    queryKey: ['products', { status: 'active', cursor, limit: PAGE_SIZE }],
    queryFn: () => api.listProducts({ status: 'active', cursor, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  if (isError) {
    return <p role="alert">Could not load products.</p>;
  }

  const nextCursor = data?.nextCursor;

  return (
    <section>
      <h1>Products</h1>
      <ul className="product-grid" aria-busy={isPending || isPlaceholderData}>
        {isPending
          ? Array.from({ length: PAGE_SIZE }, (_, index) => (
              <li key={index} className="product-card">
                <Skeleton height="1.25rem" />
                <Skeleton width="40%" />
              </li>
            ))
          : data.items.map((product) => (
              <li key={product.id} className="product-card">
                <Link to={`/products/${product.id}`}>{product.title}</Link>
                <span>{formatPrice(product.priceCents)}</span>
              </li>
            ))}
      </ul>
      <Pagination
        hasPrevious={cursors.length > 0 && !isPlaceholderData}
        hasNext={Boolean(nextCursor) && !isPlaceholderData}
        onPrevious={() => setCursors((previous) => previous.slice(0, -1))}
        onNext={() => nextCursor && setCursors((previous) => [...previous, nextCursor])}
      />
    </section>
  );
}
