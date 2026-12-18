import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '..';

describe('Pagination', () => {
  it('enables only the available directions', async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(<Pagination hasPrevious={false} hasNext onPrevious={onPrevious} onNext={onNext} />);

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).toHaveBeenCalledOnce();
  });
});
