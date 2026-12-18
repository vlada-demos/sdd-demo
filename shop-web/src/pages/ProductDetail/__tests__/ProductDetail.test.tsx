import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { buildProduct } from '../../../../test/build-product';
import { renderPage } from '../../../../test/render-page';
import { api } from '../../../shared/api/client';
import { ProductDetail } from '../ProductDetail';

const route = { path: '/products/:id', url: '/products/p1' };

describe('ProductDetail', () => {
  it('renders the seller rating and adds the product to the cart', async () => {
    const getProduct = vi.spyOn(api, 'getProduct').mockResolvedValue(buildProduct());
    renderPage(<ProductDetail />, route);

    expect(await screen.findByRole('heading', { name: 'Desk Lamp' })).toBeInTheDocument();
    expect(getProduct).toHaveBeenCalledWith('p1');
    expect(screen.getByRole('img', { name: '4.5 out of 5' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(JSON.parse(localStorage.getItem('shop.cart') ?? '')).toEqual([
      { productId: 'p1', title: 'Desk Lamp', priceCents: 4900, qty: 1 },
    ]);
  });

  it('does not sell archived products', async () => {
    vi.spyOn(api, 'getProduct').mockResolvedValue(buildProduct({ status: 'archived' }));
    renderPage(<ProductDetail />, route);

    expect(await screen.findByRole('button', { name: 'Unavailable' })).toBeDisabled();
  });
});
