import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../../shared/api/client';
import { MAX_QTY, useCart } from '../../shared/cart/useCart';
import { formatPrice } from '../../shared/lib/format-price';
import { Button, Input } from '../../shared/ui';

export function Cart() {
  const { items, totalCents, setQty, remove, clear } = useCart();
  const placeOrder = useMutation({
    mutationFn: () =>
      api.createOrder({ items: items.map(({ productId, qty }) => ({ productId, qty })) }),
    onSuccess: clear,
  });

  if (placeOrder.isSuccess) {
    return <p role="status">Order {placeOrder.data.id} placed.</p>;
  }

  if (items.length === 0) {
    return (
      <p>
        Your cart is empty. <Link to="/">Browse products</Link>
      </p>
    );
  }

  return (
    <section>
      <h1>Cart</h1>
      <ul className="cart">
        {items.map((item) => (
          <li key={item.productId} className="cart__item">
            <Link to={`/products/${item.productId}`}>{item.title}</Link>
            <Input
              label={`Quantity of ${item.title}`}
              type="number"
              min={1}
              max={MAX_QTY}
              value={item.qty}
              onChange={(event) => setQty(item.productId, event.target.valueAsNumber)}
            />
            <span>{formatPrice(item.priceCents * item.qty)}</span>
            <Button
              variant="secondary"
              aria-label={`Remove ${item.title}`}
              onClick={() => remove(item.productId)}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <p className="cart__total">Total {formatPrice(totalCents)}</p>
      <Button disabled={placeOrder.isPending} onClick={() => placeOrder.mutate()}>
        Place order
      </Button>
      {placeOrder.isError && <p role="alert">Could not place the order.</p>}
    </section>
  );
}
