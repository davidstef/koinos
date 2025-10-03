import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DataProvider } from '../state/DataContext';
import Items from '../pages/Items';
import { MemoryRouter } from 'react-router-dom';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ items: [{ id: 1, name: 'qwerty', category: 'cat1', price: 10 }], total: 1, page: 1, pages: 1, limit: 20 })
  });
});

afterEach(() => {
  jest.resetAllMocks();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <DataProvider>
        <Items />
      </DataProvider>
    </MemoryRouter>
  );
}

test('calls fetch with default params', async () => {
  renderPage();
  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  
  const url = new URL(global.fetch.mock.calls[0][0]);
  
  expect(url.pathname).toMatch('/api/items');
  expect(url.searchParams.get('page')).toBe('1');
  expect(url.searchParams.get('limit')).toBe('20');
});

test('search input and calls fetch using q param', async () => {
  renderPage();
  const input = await screen.findByPlaceholderText(/search by name/i);
  fireEvent.change(input, { target: { value: 'lap' } });

  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  const url = new URL(global.fetch.mock.calls[1][0]);
  
  expect(url.searchParams.get('q')).toBe('lap');
});
