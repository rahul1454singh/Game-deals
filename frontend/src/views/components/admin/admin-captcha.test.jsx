/**
 * @file src/views/components/admin/admin-captcha.test.jsx
 * @description Integration UI tests for AdminLoginGate SVG CAPTCHA lifecycle, refresh/reset on failed login, and Customer LoginForm on-demand CAPTCHA reveal.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useAuthController } from '../../../controllers/auth.controller.js';
import { useThemeController } from '../../../controllers/theme.controller.js';
import * as apiService from '../../../services/api.service.js';
import * as authService from '../../../services/auth.service.js';
import { LoginForm } from '../account/login-form.view.jsx';
import { AdminLoginGate } from './admin-login-gate.view.jsx';

const originalSignIn = useAuthController.getState().signIn;

const MOCK_CAPTCHA_1 = {
  captchaId: 'cap-uuid-1',
  dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
  expiresInSec: 300,
};

const MOCK_CAPTCHA_2 = {
  captchaId: 'cap-uuid-2',
  dataUrl: 'data:image/svg+xml;base64,PHN2Zz48Zy8+PC9zdmc+',
  expiresInSec: 300,
};

describe('Admin & Account Login CAPTCHA UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAuthController.getState().signOut();
    useThemeController.getState().setTheme('dark');
  });

  afterEach(() => {
    useAuthController.setState({ signIn: originalSignIn });
    useAuthController.getState().signOut();
    vi.restoreAllMocks();
  });

  it('loads SVG CAPTCHA on AdminLoginGate mount, refreshes on click, and resets input + fetches fresh challenge after failed login', async () => {
    const fetchCaptchaSpy = vi
      .spyOn(authService, 'fetchAuthCaptcha')
      .mockResolvedValueOnce(MOCK_CAPTCHA_1)
      .mockResolvedValueOnce(MOCK_CAPTCHA_2)
      .mockResolvedValueOnce(MOCK_CAPTCHA_1);

    const signInMock = vi.fn().mockImplementation(async () => {
      useAuthController.setState({
        error: 'Incorrect security verification code. Please try again.',
        errorCode: 'CAPTCHA_INVALID',
        captchaRequired: true,
        isLoading: false,
      });
      return null;
    });
    useAuthController.setState({ signIn: signInMock });

    render(
      <MemoryRouter>
        <AdminLoginGate />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_1.dataUrl
      );
      expect(screen.queryByText(/Loading code/i)).not.toBeInTheDocument();
      expect(fetchCaptchaSpy).toHaveBeenCalledTimes(1);
    });

    const codeInput = screen.getByLabelText(/Security Verification Code/i);
    fireEvent.change(codeInput, { target: { value: 'ab3K9' } });
    expect(codeInput).toHaveValue('ab3K9');
    expect(codeInput.className).not.toContain('uppercase');

    // Refresh button fetches new challenge and clears input
    fireEvent.click(screen.getByRole('button', { name: /Refresh security code/i }));
    await waitFor(() => {
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_2.dataUrl
      );
      expect(screen.getByRole('button', { name: /Refresh security code/i })).not.toBeDisabled();
    });
    expect(codeInput).toHaveValue('');

    // Submit with email, password, and CAPTCHA -> failed attempt auto-clears input & fetches fresh CAPTCHA
    fireEvent.change(screen.getByLabelText(/Admin Email Address/i), {
      target: { value: 'admin@gamedeals.com.np' },
    });
    fireEvent.change(screen.getByLabelText(/Admin Password/i), {
      target: { value: 'WrongPass123' },
    });
    fireEvent.change(codeInput, { target: { value: 'XYZ23' } });

    fireEvent.click(screen.getByRole('button', { name: /Sign In to Admin Dashboard/i }));

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith({
        email: 'admin@gamedeals.com.np',
        password: 'WrongPass123',
        captchaId: MOCK_CAPTCHA_2.captchaId,
        captchaAnswer: 'XYZ23',
        portal: 'admin',
        requireCaptcha: true,
      });
      expect(fetchCaptchaSpy).toHaveBeenCalledTimes(3);
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_1.dataUrl
      );
      expect(screen.getByRole('button', { name: /Refresh security code/i })).not.toBeDisabled();
    });

    expect(codeInput).toHaveValue('');
    expect(screen.getByRole('alert')).toHaveTextContent(/Incorrect security verification code/i);
  });

  it('hides CAPTCHA on customer LoginForm by default and reveals it when server requires CAPTCHA', async () => {
    const fetchCaptchaSpy = vi
      .spyOn(authService, 'fetchAuthCaptcha')
      .mockResolvedValue(MOCK_CAPTCHA_1);

    const signInMock = vi
      .fn()
      .mockImplementationOnce(async () => {
        useAuthController.setState({
          error: 'Please enter the 5-character security verification code.',
          errorCode: 'CAPTCHA_REQUIRED',
          captchaRequired: true,
          isLoading: false,
        });
        return null;
      })
      .mockImplementationOnce(async () => {
        const adminUser = {
          id: 'usr-admin',
          name: 'Admin',
          email: 'admin@gamedeals.com.np',
          role: 'admin',
          provider: 'email',
        };
        useAuthController.setState({ user: adminUser, error: '', errorCode: '', captchaRequired: false });
        return adminUser;
      });
    useAuthController.setState({ signIn: signInMock });

    render(
      <MemoryRouter>
        <LoginForm />
      </MemoryRouter>
    );

    // Normal shopper login form does not show CAPTCHA initially
    expect(screen.queryByLabelText(/Security Verification Code/i)).not.toBeInTheDocument();
    expect(fetchCaptchaSpy).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'admin@gamedeals.com.np' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'AdminSecret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Log in$/i }));

    // Backend responded captchaRequired: true -> CAPTCHA widget reveals automatically
    await waitFor(() => {
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_1.dataUrl
      );
      expect(screen.getByRole('button', { name: /Refresh security code/i })).not.toBeDisabled();
      expect(fetchCaptchaSpy).toHaveBeenCalledTimes(1);
    });

    const captchaInput = screen.getByLabelText(/Security Verification Code/i);
    fireEvent.change(captchaInput, { target: { value: 'K7M2P' } });
    fireEvent.click(screen.getByRole('button', { name: /^Log in$/i }));

    await waitFor(() => {
      expect(signInMock).toHaveBeenLastCalledWith({
        email: 'admin@gamedeals.com.np',
        password: 'AdminSecret123',
        captchaId: MOCK_CAPTCHA_1.captchaId,
        captchaAnswer: 'K7M2P',
        requireCaptcha: true,
      });
    });
  });

  it('re-fetches CAPTCHA with matching light/dark theme when website theme changes', async () => {
    useThemeController.getState().setTheme('light');
    const fetchCaptchaSpy = vi
      .spyOn(authService, 'fetchAuthCaptcha')
      .mockResolvedValueOnce(MOCK_CAPTCHA_1)
      .mockResolvedValueOnce(MOCK_CAPTCHA_2);

    render(
      <MemoryRouter>
        <AdminLoginGate />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fetchCaptchaSpy).toHaveBeenNthCalledWith(1, 'light');
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_1.dataUrl
      );
    });

    const refreshBtn = screen.getByRole('button', { name: /Refresh security code/i });
    expect(refreshBtn.className).toContain('bg-surface-2');
    expect(refreshBtn.className).toContain('text-text');
    expect(refreshBtn.parentElement.className).toContain('bg-surface');

    act(() => {
      useThemeController.getState().setTheme('dark');
    });

    await waitFor(() => {
      expect(fetchCaptchaSpy).toHaveBeenNthCalledWith(2, 'dark');
      expect(screen.getByAltText(/Security verification code/i)).toHaveAttribute(
        'src',
        MOCK_CAPTCHA_2.dataUrl
      );
    });
  });

  it('forwards captchaId, captchaAnswer, portal, and requireCaptcha through auth.service when backend API is active', async () => {
    vi.spyOn(apiService, 'shouldUseBackendApi').mockReturnValue(true);
    const apiSpy = vi
      .spyOn(apiService, 'apiRequest')
      .mockResolvedValueOnce(MOCK_CAPTCHA_1)
      .mockResolvedValueOnce(MOCK_CAPTCHA_2)
      .mockResolvedValueOnce({
        token: 'jwt-tok',
        user: { id: 'a1', email: 'admin@gamedeals.com.np', role: 'admin', name: 'Admin' },
      });

    const lightCap = await authService.fetchAuthCaptcha('light');
    expect(lightCap).toEqual(MOCK_CAPTCHA_1);
    expect(apiSpy).toHaveBeenNthCalledWith(1, '/api/auth/captcha?theme=light');

    const darkCap = await authService.fetchAuthCaptcha('dark');
    expect(darkCap).toEqual(MOCK_CAPTCHA_2);
    expect(apiSpy).toHaveBeenNthCalledWith(2, '/api/auth/captcha?theme=dark');

    const user = await authService.signInWithEmail({
      email: 'ADMIN@GAMEDEALS.COM.NP ',
      password: 'Password@123',
      captchaId: darkCap.captchaId,
      captchaAnswer: 'e3T6r',
      portal: 'admin',
      requireCaptcha: true,
    });

    expect(user.role).toBe('admin');
    expect(apiSpy).toHaveBeenLastCalledWith('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@gamedeals.com.np',
        password: 'Password@123',
        portal: 'admin',
        requireCaptcha: true,
        captchaId: MOCK_CAPTCHA_2.captchaId,
        captchaAnswer: 'e3T6r',
      },
    });
  });

  it('uses local Vite proxy instead of remote LAN VITE_API_URL when browsing on localhost in dev mode', () => {
    expect(
      apiService.resolveApiBaseUrl({
        configuredUrl: 'http://10.10.109.102:5000',
        isDev: true,
        currentHostname: 'localhost',
      })
    ).toBe('');

    expect(
      apiService.resolveApiBaseUrl({
        configuredUrl: 'http://10.10.109.102:5000',
        isDev: true,
        currentHostname: '10.10.109.102',
      })
    ).toBe('http://10.10.109.102:5000');

    expect(
      apiService.resolveApiBaseUrl({
        configuredUrl: 'http://localhost:5001',
        isDev: true,
        currentHostname: 'localhost',
      })
    ).toBe('http://localhost:5001');
  });
});
