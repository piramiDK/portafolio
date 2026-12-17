import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Eye,
  Globe2,
  LoaderCircle,
  RefreshCw,
  Users,
} from 'lucide-react';

import { tccworkApi } from '../services/tccworkApi';

const getCountryName = (countryCode) => {
  if (!countryCode || countryCode === 'XX') {
    return 'País no identificado';
  }

  try {
    const regionNames = new Intl.DisplayNames(
      ['es'],
      { type: 'region' }
    );

    return regionNames.of(countryCode);
  } catch {
    return countryCode;
  }
};

const getCountryFlag = (countryCode) => {
  if (
    !countryCode ||
    countryCode === 'XX'
  ) {
    return '🌐';
  }

  return countryCode
    .toUpperCase()
    .split('')
    .map((letter) =>
      String.fromCodePoint(
        127397 + letter.charCodeAt(0)
      )
    )
    .join('');
};

export default function SiteAnalyticsCard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = async (isRefresh = false) => {
    try {
      setError('');

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data =
        await tccworkApi.getSiteAnalytics(7);

      setAnalytics(data);
    } catch {
      setError(
        'No fue posible consultar las visitas del sitio.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const maximumVisits = useMemo(() => {
    const values =
      analytics?.daily_visits?.map(
        (item) => item.visits
      ) ?? [];

    return Math.max(...values, 1);
  }, [analytics]);

  if (loading) {
    return (
      <section className="flex min-h-[270px] items-center justify-center rounded-2xl border border-white/[0.08] bg-[#101c2c]">
        <LoaderCircle className="h-6 w-6 animate-spin text-cyan-300" />
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101c2c] shadow-[0_18px_50px_rgba(0,0,0,.18)]">
      <header className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-cyan-300" />

            <h2 className="text-base font-bold text-white">
              Visitas de Tech Code Craft
            </h2>
          </div>

          <p className="mt-1 text-xs text-slate-400">
            Actividad registrada en techcodecraft.com
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadAnalytics(true)}
          disabled={refreshing}
          aria-label="Actualizar estadísticas"
          title="Actualizar estadísticas"
          className="
            flex h-10 w-10 items-center justify-center
            rounded-xl border border-white/[0.09]
            bg-[#152338] text-slate-300 transition
            hover:border-cyan-400/40
            hover:bg-cyan-400/10
            hover:text-cyan-200
            disabled:cursor-wait
            disabled:opacity-60
          "
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing ? 'animate-spin' : ''
            }`}
          />
        </button>
      </header>

      {error ? (
        <div className="px-6 py-8 text-sm text-rose-300">
          {error}
        </div>
      ) : (
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="border-b border-white/[0.08] p-6 lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-2 gap-3">
              <article className="rounded-xl border border-blue-400/15 bg-blue-500/[0.07] p-4">
                <div className="flex items-center gap-2 text-blue-300">
                  <Eye className="h-4 w-4" />

                  <span className="text-xs font-medium">
                    Visitas de hoy
                  </span>
                </div>

                <strong className="mt-3 block text-3xl text-white">
                  {analytics?.today?.visits ?? 0}
                </strong>
              </article>

              <article className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07] p-4">
                <div className="flex items-center gap-2 text-cyan-300">
                  <Users className="h-4 w-4" />

                  <span className="text-xs font-medium">
                    Visitantes únicos
                  </span>
                </div>

                <strong className="mt-3 block text-3xl text-white">
                  {analytics?.today?.unique_visitors ?? 0}
                </strong>
              </article>
            </div>

            <div className="mt-6">
              <div className="mb-4 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-400" />

                <h3 className="text-sm font-semibold text-white">
                  Últimos 7 días
                </h3>
              </div>

              <div className="flex h-28 items-end gap-2">
                {analytics?.daily_visits?.map((day) => {
                  const height = Math.max(
                    (day.visits / maximumVisits) * 100,
                    day.visits > 0 ? 12 : 3
                  );

                  return (
                    <div
                      key={day.date}
                      className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[10px] text-slate-400 opacity-0 transition group-hover:opacity-100">
                        {day.visits}
                      </span>

                      <div
                        title={`${day.visits} visitas`}
                        className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-blue-600 to-cyan-300 transition hover:brightness-125"
                        style={{
                          height: `${height}%`,
                        }}
                      />

                      <span className="text-[9px] text-slate-500">
                        {new Date(
                          `${day.date}T12:00:00`
                        ).toLocaleDateString(
                          'es',
                          { weekday: 'short' }
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-sm font-semibold text-white">
              Visitas de hoy por país
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Ubicación aproximada de los visitantes
            </p>

            <div className="mt-5 space-y-3">
              {analytics?.countries?.length > 0 ? (
                analytics.countries.map((country) => (
                  <article
                    key={country.country_code}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="text-xl"
                        aria-hidden="true"
                      >
                        {getCountryFlag(
                          country.country_code
                        )}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium capitalize text-slate-200">
                          {getCountryName(
                            country.country_code
                          )}
                        </p>

                        <p className="text-[11px] text-slate-500">
                          {country.unique_visitors}{' '}
                          visitantes únicos
                        </p>
                      </div>
                    </div>

                    <strong className="shrink-0 text-sm text-cyan-300">
                      {country.visits}{' '}
                      {Number(country.visits) === 1
                        ? 'visita'
                        : 'visitas'}
                    </strong>
                  </article>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.09] px-4 py-8 text-center text-sm text-slate-500">
                  Todavía no hay visitas registradas hoy.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}