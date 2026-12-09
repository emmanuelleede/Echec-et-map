import React, { useMemo, useState } from 'react';
import { Search, Swords, ShieldAlert, ArrowUpDown } from 'lucide-react';
import { CampaignMap, ContinentId } from '../types/game';
import { COUNTRIES_LIST, formatArea, formatPopulation } from '../data/countries';
import { CountryFlagBadge } from '../data/countryFlags';

interface CountryListViewProps {
  campaign: CampaignMap;
  selectedCountryId: string | null;
  onSelectAndInspect: (countryId: string) => void;
  onStartMatch: (countryId: string) => void;
  onRequestChallenge: (countryId: string) => void;
}

type SortKey = 'name' | 'population' | 'area' | 'wins';

export const CountryListView: React.FC<CountryListViewProps> = ({
  campaign,
  selectedCountryId,
  onSelectAndInspect,
  onStartMatch,
  onRequestChallenge,
}) => {
  const [query, setQuery] = useState('');
  const [continentFilter, setContinentFilter] = useState<'Tous' | ContinentId>('Tous');
  const [statusFilter, setStatusFilter] = useState<'all' | 'free' | 'contested' | 'occupied'>('all');
  const [sizeFilter, setSizeFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((v) => !v);
    } else {
      setSortBy(key);
      setSortAsc(key === 'name');
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COUNTRIES_LIST.filter((c) => {
      if (q && !c.nameFr.toLowerCase().includes(q) && !c.continent.toLowerCase().includes(q)) {
        return false;
      }
      if (continentFilter !== 'Tous' && c.continent !== continentFilter) {
        return false;
      }
      if (sizeFilter === 'small' && c.requiredWins > 2) return false;
      if (sizeFilter === 'medium' && (c.requiredWins < 3 || c.requiredWins > 6)) return false;
      if (sizeFilter === 'large' && c.requiredWins < 7) return false;

      const st = campaign.countries[c.id];
      if (statusFilter === 'free' && (st?.occupant || (st?.history.length ?? 0) > 0)) return false;
      if (statusFilter === 'occupied' && !st?.occupant) return false;
      if (statusFilter === 'contested' && (!st || st.occupant !== null || st.history.length === 0) && !st?.contested) {
        return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.nameFr.localeCompare(b.nameFr, 'fr');
      else if (sortBy === 'population') cmp = a.population - b.population;
      else if (sortBy === 'area') cmp = a.areaKm2 - b.areaKm2;
      else if (sortBy === 'wins') cmp = a.requiredWins - b.requiredWins;
      return sortAsc ? cmp : -cmp;
    });
  }, [query, continentFilter, statusFilter, sizeFilter, sortBy, sortAsc, campaign.countries]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un pays (ex. France, Japon, Luxembourg)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={continentFilter}
          onChange={(e) => setContinentFilter(e.target.value as 'Tous' | ContinentId)}
          className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="Tous">Tous les continents</option>
          <option value="Europe">Europe</option>
          <option value="Amériques">Amériques</option>
          <option value="Afrique">Afrique</option>
          <option value="Asie">Asie</option>
          <option value="Océanie">Océanie</option>
          <option value="Antarctique">Antarctique</option>
        </select>

        <select
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value as 'all' | 'small' | 'medium' | 'large')}
          className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="all">Toutes tailles (1–10)</option>
          <option value="small">Petits pays (1–2 victoires)</option>
          <option value="medium">Pays moyens (3–6 victoires)</option>
          <option value="large">Grands pays (7–10 victoires)</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'free' | 'contested' | 'occupied')}
          className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
        >
          <option value="all">Tous statuts</option>
          <option value="free">Libres</option>
          <option value="contested">En cours / Contestés</option>
          <option value="occupied">Conquis</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1 tabular-nums">
        <span>
          {filtered.length} {filtered.length > 1 ? 'pays affichés' : 'pays affiché'} sur{' '}
          {COUNTRIES_LIST.length}
        </span>
        <span>Barème : 1 victoire (petit pays) à 10 victoires (superpuissance)</span>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden shadow-xs">
        <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Pays</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium">Continent</th>
                <th className="py-3 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('population')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ml-auto"
                  >
                    <span>Population</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('area')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ml-auto"
                  >
                    <span>Superficie</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('wins')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ml-auto"
                  >
                    <span>Victoires</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 font-medium">Score duels</th>
                <th className="py-3 px-4 font-medium">Occupant</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70 text-sm">
              {filtered.map((country) => {
                const st = campaign.countries[country.id];
                const winsA = st?.teamAWins ?? 0;
                const winsB = st?.teamBWins ?? 0;
                const draws = st?.draws ?? 0;
                const isSelected = selectedCountryId === country.id;
                const occupant = st?.occupant ?? null;

                return (
                  <tr
                    key={country.id}
                    onClick={() => onSelectAndInspect(country.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-amber-500/10 dark:bg-slate-800/80'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <CountryFlagBadge countryId={country.id} className="w-6 h-4" />
                        <div>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {country.nameFr}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {country.sizeTierLabel}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs">
                      {country.continent}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
                      {formatPopulation(country.population)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatArea(country.areaKm2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-600 dark:text-amber-300 font-semibold">
                      {country.requiredWins}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums whitespace-nowrap">
                        <span style={{ color: campaign.teamA.colorHex }}>{winsA}</span>
                        <span className="text-slate-400 dark:text-slate-600">–</span>
                        <span style={{ color: campaign.teamB.colorHex }}>{winsB}</span>
                        {draws > 0 && (
                          <span className="text-slate-500 dark:text-slate-400">
                            · {draws} pat
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {occupant ? (
                        <span
                          className="font-semibold"
                          style={{
                            color:
                              occupant === 'teamA'
                                ? campaign.teamA.colorHex
                                : campaign.teamB.colorHex,
                          }}
                        >
                          {occupant === 'teamA' ? campaign.teamA.name : campaign.teamB.name}
                        </span>
                      ) : st?.contested ? (
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          Remis en jeu
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Libre</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {occupant ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRequestChallenge(country.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 border border-slate-300 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Remise en jeu</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartMatch(country.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          <span>Jouer</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
