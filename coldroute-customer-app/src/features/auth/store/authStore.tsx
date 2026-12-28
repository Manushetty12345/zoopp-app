/**
 * Zoopp Customer App — Auth Store (React Context + hooks)
 * No external state library needed. Simple context approach.
 */

import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { storage } from '../../../shared/services/storage';

export type AuthUser = {
  id: string;
  phone: string;
  name?: string;
  kycComplete?: boolean;
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  onboardingComplete: boolean;
  mpinHash: string | null;
  biometricsEnabled: boolean;
  language: string;
  loading: boolean;
};

type AuthAction =
  | { type: 'BOOTSTRAP'; payload: Partial<AuthState> }
  | { type: 'LOGIN'; payload: { user: AuthUser; accessToken: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_LANGUAGE'; payload: string }
  | { type: 'SET_MPIN'; payload: string }
  | { type: 'SET_BIOMETRICS'; payload: boolean }
  | { type: 'SET_ONBOARDING_COMPLETE' }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  onboardingComplete: false,
  mpinHash: null,
  biometricsEnabled: false,
  language: 'en',
  loading: true,
};

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'BOOTSTRAP':
      return { ...state, ...action.payload, loading: false };
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
      };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    case 'SET_LANGUAGE':
      return { ...state, language: action.payload };
    case 'SET_MPIN':
      return { ...state, mpinHash: action.payload };
    case 'SET_BIOMETRICS':
      return { ...state, biometricsEnabled: action.payload };
    case 'SET_ONBOARDING_COMPLETE':
      return { ...state, onboardingComplete: true };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

type AuthContextType = {
  state: AuthState;
  login: (user: AuthUser, accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  setLanguage: (lang: string) => Promise<void>;
  setMpin: (hash: string) => Promise<void>;
  setBiometrics: (enabled: boolean) => Promise<void>;
  setOnboardingComplete: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Bootstrap from AsyncStorage on first load
  useEffect(() => {
    (async () => {
      try {
        const [
          accessToken,
          mpinHash,
          biometricsEnabled,
          language,
          onboardingComplete,
          userProfile,
        ] = await Promise.all([
          storage.getAccessToken(),
          storage.getMpinHash(),
          storage.isBiometricsEnabled(),
          storage.getLanguage(),
          storage.isOnboardingComplete(),
          storage.getUserProfile(),
        ]);

        dispatch({
          type: 'BOOTSTRAP',
          payload: {
            accessToken,
            isAuthenticated: !!accessToken,
            mpinHash,
            biometricsEnabled,
            language: language || 'en',
            onboardingComplete,
            user: userProfile ? (userProfile as unknown as AuthUser) : null,
          },
        });
      } catch {
        dispatch({ type: 'BOOTSTRAP', payload: { loading: false } });
      }
    })();
  }, []);

  const login = async (user: AuthUser, accessToken: string, refreshToken: string) => {
    await storage.setTokens(accessToken, refreshToken);
    await storage.setUserId(user.id);
    await storage.setUserProfile(user as unknown as Record<string, unknown>);
    dispatch({ type: 'LOGIN', payload: { user, accessToken } });
  };

  const logout = async () => {
    await storage.clearAll();
    dispatch({ type: 'LOGOUT' });
  };

  const setLanguage = async (lang: string) => {
    await storage.setLanguage(lang);
    dispatch({ type: 'SET_LANGUAGE', payload: lang });
  };

  const setMpin = async (hash: string) => {
    await storage.setMpinHash(hash);
    dispatch({ type: 'SET_MPIN', payload: hash });
  };

  const setBiometrics = async (enabled: boolean) => {
    await storage.setBiometricsEnabled(enabled);
    dispatch({ type: 'SET_BIOMETRICS', payload: enabled });
  };

  const setOnboardingComplete = async () => {
    await storage.setOnboardingComplete(true);
    dispatch({ type: 'SET_ONBOARDING_COMPLETE' });
  };

  return (
    <AuthContext.Provider
      value={{ state, login, logout, setLanguage, setMpin, setBiometrics, setOnboardingComplete }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
