import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPage } from '../../../../test/render-page';
import { api } from '../../../shared/api/client';
import { Cart } from '../Cart';

describe('Cart', () => {
  beforeEach(() => {
    localStorage.setItem(
      'shop.cart',
      JSON.stringify([{ productId: 'p1', title: 'Desk Lamp', priceCents: 4900, qty: 2 }]),
    );
  });

  it('restores items from localStorage and updates the quantity', () => {
    renderPage(<Cart />);
    expect(screen.getByText('Total $98.00')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Quantity of Desk Lamp'), { target: { value: '3' } });

    expect(screen.getByText('Total $147.00')).toBeInTheDocument();
  });

  it('removes items', async () => {
    renderPage(<Cart />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove Desk Lamp' }));

    expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument();
    expect(localStorage.getItem('shop.cart')).toBe('[]');
  });

  it('places the order and clears the cart', async () => {
    const createOrder = vi.spyOn(api, 'createOrder').mockResolvedValue({
      id: 'o1',
      userId: 'u1',
      items: [],
      status: 'pending',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    renderPage(<Cart />);

    await userEvent.click(screen.getByRole('button', { name: 'Place order' }));

    expect(await screen.findByText('Order o1 placed.')).toBeInTheDocument();
    expect(createOrder).toHaveBeenCalledWith({ items: [{ productId: 'p1', qty: 2 }] });
    expect(localStorage.getItem('shop.cart')).toBe('[]');
  });
});
