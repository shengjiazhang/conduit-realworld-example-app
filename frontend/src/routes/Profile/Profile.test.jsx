import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { HashRouter, useParams } from 'react-router-dom';
import axios from 'axios';
import AuthProvider from '../../context/AuthContext';
import Profile from './Profile';
import ProfileAboutMe from './ProfileAboutMe';

vi.mock('axios');

vi.mock('../../components/AuthorInfo', () => ({
  default: () => <div data-testid="author-info" />
}));

vi.mock('../../components/ContainerRow', () => ({
  default: ({ children }) => <div className="container-row">{children}</div>
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn()
  };
});

const Wrapper = ({ children }) => (
  <HashRouter>
    <AuthProvider>
      {children}
    </AuthProvider>
  </HashRouter>
);

describe('Profile Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useParams).mockReturnValue({ username: 'testuser' });
  });

  it('renders all three navigation tabs in the required order', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { profile: { username: 'testuser', bio: 'Test bio' } } });
    render(<Profile />, { wrapper: Wrapper });
    await screen.findByRole('link', { name: /about me/i });
    const navPills = document.querySelector('.nav-pills');
    const tabLinks = navPills.querySelectorAll('a');
    const tabLabels = Array.from(tabLinks).map(link => link.textContent.trim());

    expect(tabLabels).toEqual(['My Articles', 'Favorited Articles', 'About Me']);
  });

  it('preserves existing My Articles tab functionality (no regression)', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { profile: { username: 'testuser', bio: '' } } });
    render(<Profile />, { wrapper: Wrapper });
    const myArticlesTab = await screen.findByRole('link', { name: /my articles/i });
    expect(myArticlesTab).toBeInTheDocument();
    expect(myArticlesTab.getAttribute('href')).toBe('#/@testuser');
  });

  it('preserves existing Favorited Articles tab functionality (no regression)', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { profile: { username: 'testuser', bio: '' } } });
    render(<Profile />, { wrapper: Wrapper });
    const favArticlesTab = await screen.findByRole('link', { name: /favorited articles/i });
    expect(favArticlesTab).toBeInTheDocument();
    expect(favArticlesTab.getAttribute('href')).toBe('#/@testuser/favorites');
  });

  it('renders the new About Me tab with correct navigation path', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { profile: { username: 'testuser', bio: '' } } });
    render(<Profile />, { wrapper: Wrapper });
    const aboutMeTab = await screen.findByRole('link', { name: /about me/i });
    expect(aboutMeTab).toBeInTheDocument();
    expect(aboutMeTab.getAttribute('href')).toBe('#/@testuser/about');
  });

  it('renders loading state when profile is being fetched', () => {
    vi.mocked(axios.get).mockImplementation(() => new Promise(() => {}));
    render(<Profile />, { wrapper: Wrapper });
    expect(screen.getByText('Loading profile...')).toBeInTheDocument();
  });

  it('renders error state when profile fetch fails', async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error('Network error'));
    render(<Profile />, { wrapper: Wrapper });
    expect(await screen.findByText('Failed to load profile.')).toBeInTheDocument();
  });

  it('renders the content container for child route Outlet', async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { profile: { username: 'testuser', bio: '' } } });
    const { container } = render(<Profile />, { wrapper: Wrapper });
    await screen.findByRole('link', { name: /my articles/i });
    const contentWrapper = container.querySelector('.col-xs-12.col-md-10.offset-md-1');
    const navPillsElement = container.querySelector('.nav-pills');
    expect(contentWrapper).toContainElement(navPillsElement);
  });
});

describe('ProfileAboutMe Component', () => {
  it('renders full user bio content correctly when bio is present', () => {
    const mockProfile = { bio: 'This is my personal about me section.\nI write about web development and open source projects.' };
    render(<ProfileAboutMe profile={mockProfile} />, { wrapper: Wrapper });
    expect(screen.getByText(/This is my personal about me section./i)).toBeInTheDocument();
    expect(screen.getByText(/I write about web development and open source projects./i)).toBeInTheDocument();
  });

  it('renders empty bio fallback text when user has no bio', () => {
    const mockProfile = { bio: '' };
    render(<ProfileAboutMe profile={mockProfile} />, { wrapper: Wrapper });
    expect(screen.getByText(/This user hasn't written a bio yet./i)).toBeInTheDocument();
  });

  it('renders empty bio fallback text when bio only contains whitespace', () => {
    const mockProfile = { bio: '   \n\t  ' };
    render(<ProfileAboutMe profile={mockProfile} />, { wrapper: Wrapper });
    expect(screen.getByText(/This user hasn't written a bio yet./i)).toBeInTheDocument();
  });

  it('handles undefined profile gracefully without errors', () => {
    render(<ProfileAboutMe profile={undefined} />, { wrapper: Wrapper });
    expect(screen.getByText(/This user hasn't written a bio yet./i)).toBeInTheDocument();
  });
});
