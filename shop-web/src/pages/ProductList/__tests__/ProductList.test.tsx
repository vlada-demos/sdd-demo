import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { buildProduct } from '../../../../test/build-product';
import { renderPage } from '../../../../test/render-page';
import { api } from '../../../shared/api/client';
import { ProductList } from '../ProductList';

describe('ProductList', () => {
  it('shows skeletons and then the products', async () => {
    vi.spyOn(api, 'listProducts').mockResolvedValue({ items: [buildProduct()], nextCursor: null });
    renderPage(<ProductList />);

    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0);
    expect(await screen.findByRole('link', { name: 'Desk Lamp' })).toHaveAttribute(
      'href',
      '/products/p1',
    );
    expect(screen.getByText('$49.00')).toBeInTheDocument();
    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument();
  });

  it('moves between pages with the cursor', async () => {
    const listProducts = vi.spyOn(api, 'listProducts').mockImplementation(({ cursor } = {}) =>
      Promise.resolve(
        cursor
          ? { items: [buildProduct({ id: 'p2', title: 'Wall Clock' })], nextCursor: null }
          : { items: [buildProduct()], nextCursor: 'c1' },
      ),
    );
    renderPage(<ProductList />);
    await screen.findByText('Desk Lamp');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Wall Clock')).toBeInTheDocument();
    expect(listProducts).toHaveBeenLastCalledWith({ status: 'active', cursor: 'c1', limit: 12 });
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByText('Desk Lamp')).toBeInTheDocument();
  });

  it('shows an error when loading fails', async () => {
    vi.spyOn(api, 'listProducts').mockRejectedValue(new Error('down'));
    renderPage(<ProductList />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load products.');
  });
});
