import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, test } from 'vitest';
import { Login } from '../pages/Login';

test('renders login form', () => {
  render(<MemoryRouter><Login /></MemoryRouter>);
  expect(screen.getByText('IMS Console')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
});
