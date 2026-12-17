import { useEffect } from 'react';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://api.techcodecraft.com/api';

export default function SiteVisitTracker() {
  useEffect(() => {
    const registerVisit = async () => {
      try {
        await fetch(`${API_URL}/analytics/visit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            path: `${window.location.pathname}${window.location.search}`,
          }),
          keepalive: true,
        });
      } catch {
        /*
         * Un error de analítica nunca debe afectar
         * el funcionamiento de la página.
         */
      }
    };

    registerVisit();
  }, []);

  return null;
}