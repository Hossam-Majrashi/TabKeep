import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import App from '@/entrypoints/popup/App';
import { createTabGroup } from '@/src/lib/storage';

describe('TabKeep Popup UI', () => {
  beforeEach(() => {
    cleanup();
    fakeBrowser.reset();
    document.documentElement.classList.remove('dark');
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
    vi.spyOn(fakeBrowser.tabs, 'query').mockImplementation((async () => [
      {
        id: 10,
        index: 0,
        windowId: 1,
        highlighted: true,
        active: true,
        pinned: false,
        incognito: false,
        title: 'WXT Docs',
        url: 'https://wxt.dev/',
      },
      {
        id: 11,
        index: 1,
        windowId: 1,
        highlighted: false,
        active: false,
        pinned: false,
        incognito: false,
        title: 'TypeScript',
        url: 'https://www.typescriptlang.org/',
      },
    ]) as unknown as typeof fakeBrowser.tabs.query);
  });

  it('saves open tabs into a named group and restores them with one click', async () => {
    const createSpy = vi
      .spyOn(fakeBrowser.tabs, 'create')
      .mockResolvedValue({ id: 99 } as never);
    vi.spyOn(fakeBrowser.tabs, 'update').mockResolvedValue({} as never);

    render(<App />);

    const saveOpenBtn = await screen.findByRole('button', {
      name: /Save Open Tabs \(2\)/i,
    });
    fireEvent.click(saveOpenBtn);

    const nameInput = screen.getByPlaceholderText(/Name \(optional/i);
    fireEvent.change(nameInput, { target: { value: 'Dev Stack' } });
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));

    expect(await screen.findByText('Dev Stack')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: /^Open$/i }),
    );

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(2);
    });
  });

  it('creates an empty group, edits name & links, searches, and deletes', async () => {
    await createTabGroup('Alpha', [
      { id: 't1', title: 'Alpha Site', url: 'https://alpha.example/' },
    ]);

    render(<App />);
    expect(await screen.findByText('Alpha')).toBeTruthy();

    // Create custom empty group
    fireEvent.click(screen.getByRole('button', { name: /New Group/i }));
    fireEvent.change(screen.getByPlaceholderText(/Group name/i), {
      target: { value: 'Reading List' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Create$/i }));

    expect(await screen.findByText('Reading List')).toBeTruthy();

    // Search filter
    const searchInput = screen.getByRole('searchbox', {
      name: /Search saved groups/i,
    });
    fireEvent.change(searchInput, { target: { value: 'Alpha' } });
    expect(screen.queryByText('Reading List')).toBeNull();
    expect(screen.getByText('Alpha')).toBeTruthy();

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('Reading List')).toBeTruthy();

    // Edit Alpha group name and add a link
    const editButtons = screen.getAllByRole('button', { name: /Edit group/i });
    fireEvent.click(editButtons[1]!); // Alpha is second (Reading List was prepended)

    const groupNameInput = screen.getByLabelText('Group Name');
    fireEvent.change(groupNameInput, { target: { value: 'Alpha Updated' } });

    fireEvent.change(screen.getByLabelText('Add Link'), {
      target: { value: 'beta.example' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    expect(await screen.findByText('Alpha Updated')).toBeTruthy();

    // Delete Reading List
    const deleteButtons = screen.getAllByRole('button', {
      name: /Delete group/i,
    });
    fireEvent.click(deleteButtons[0]!);
    fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));

    await waitFor(() => {
      expect(screen.queryByText('Reading List')).toBeNull();
    });
  });

  it('cycles theme between system, light, and dark', async () => {
    render(<App />);
    const themeBtn = await screen.findByRole('button', { name: /Theme:/i });
    fireEvent.click(themeBtn); // system -> light
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(themeBtn); // light -> dark
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('renders developer details in the footer', async () => {
    render(<App />);
    expect(await screen.findByText('Hossam Hassan Majrashi')).toBeTruthy();

    const emailLink = screen.getByRole('link', { name: /Email/i });
    expect(emailLink.getAttribute('href')).toBe('mailto:Hossam.Majrashi@gmail.com');

    const siteLink = screen.getByRole('link', { name: /Works/i });
    expect(siteLink.getAttribute('href')).toBe(
      'https://hossam-majrashi.github.io/Works/',
    );
  });

  it('switches UI language between English (LTR) and Arabic (RTL)', async () => {
    render(<App />);
    const langBtn = await screen.findByRole('button', {
      name: /Switch language to Arabic/i,
    });
    fireEvent.click(langBtn);

    expect(await screen.findByText(/حفظ التبويبات \(2\)/)).toBeTruthy();
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    expect(screen.getByText('حسام حسن مجرشي')).toBeTruthy();

    const backToEnBtn = screen.getByRole('button', {
      name: /Switch language to English/i,
    });
    fireEvent.click(backToEnBtn);
    expect(await screen.findByText(/Save Open Tabs \(2\)/)).toBeTruthy();
    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByText('Hossam Hassan Majrashi')).toBeTruthy();
  });
});
