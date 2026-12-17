import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api } from '../../api';
import { tccworkApi } from '../services/tccworkApi';

const TccWorkAuthContext = createContext(null);

export function TccWorkAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('tccwork_token');

    if (!token) {
      setReady(true);
      return;
    }

    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    tccworkApi
      .me()
      .then(({ user }) => {
        setUser(user);
      })
      .catch(() => {
        localStorage.removeItem('tccwork_token');
        delete api.defaults.headers.common.Authorization;
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  async function login(email, password) {
    return await tccworkApi.login({
      email,
      password,
    });
  }

  async function verifyCode(verificationId, code) {
    const data = await tccworkApi.verifyCode({
      verification_id: verificationId,
      code,
    });

    localStorage.setItem('tccwork_token', data.token);

    api.defaults.headers.common.Authorization =
      `Bearer ${data.token}`;

    setUser(data.user);

    return data.user;
  }

  async function logout() {
    try {
      await tccworkApi.logout();
    } finally {
      localStorage.removeItem('tccwork_token');

      delete api.defaults.headers.common.Authorization;

      setUser(null);
    }
  }


  async function refreshUser() {
    const data =
      await tccworkApi.me();

    setUser(
      data?.user || null
    );

    return data?.user || null;
  }


  function updateAuthUser(nextUser) {
    setUser(nextUser);
  }

  const value = useMemo(
    () => ({
      user,
      ready,
      login,
      verifyCode,
      logout,
      refreshUser,
      updateAuthUser,

      isAdmin: user?.role === 'admin',
      isSubadmin: user?.role === 'subadmin',
      isProgrammer: user?.role === 'programmer',
    }),
    [user, ready]
  );

  return (
    <TccWorkAuthContext.Provider value={value}>
      {children}
    </TccWorkAuthContext.Provider>
  );
}

export function useTccWorkAuth() {
  return useContext(TccWorkAuthContext);
}