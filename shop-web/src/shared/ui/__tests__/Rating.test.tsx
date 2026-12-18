import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Rating } from '..';

describe('Rating', () => {
  it('renders five stars filled up to the value', () => {
    render(<Rating value={3.5} />);

    const fills = screen
      .getAllByTestId('star')
      .map((star) => (star.firstElementChild as HTMLElement).style.width);

    expect(fills).toEqual(['100%', '100%', '100%', '50%', '0%']);
    expect(screen.getByRole('img', { name: '3.5 out of 5' })).toBeInTheDocument();
  });

  it('shows the count only when given', () => {
    const { rerender } = render(<Rating value={4} />);
    expect(screen.queryByText(/\(/)).not.toBeInTheDocument();

    rerender(<Rating value={4} count={0} />);
    expect(screen.getByText('(0)')).toBeInTheDocument();
  });
});
