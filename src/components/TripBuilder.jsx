import React, { useMemo, useState } from 'react';
import { Check, Compass, MapPin, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Data — edit rates, seasons and copy here. Everything below reads   */
/*  from these tables, so no logic changes are needed.                 */
/*  Months are 1-12. A range like [12, 3] wraps over the new year.     */
/*  `open` = typical overland access; your planner confirms the rest.  */
/* ------------------------------------------------------------------ */

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// rate = multiplier on the base room price, weight = share of extra nights
const PLACES = [
  { id: 'srinagar', name: 'Srinagar', region: 'Kashmir', blurb: 'Dal Lake, Mughal gardens, old city', open: [1, 12], rate: 1, weight: 3 },
  { id: 'gulmarg', name: 'Gulmarg', region: 'Kashmir', blurb: 'Meadows in summer, powder in winter', open: [1, 12], rate: 1.2, weight: 2 },
  { id: 'pahalgam', name: 'Pahalgam', region: 'Kashmir', blurb: 'Lidder river, Aru and Betaab valleys', open: [1, 12], rate: 1, weight: 2 },
  { id: 'sonamarg', name: 'Sonamarg', region: 'Kashmir', blurb: 'Thajiwas glacier, Sindh valley', open: [1, 12], rate: 0.95, weight: 1 },
  { id: 'kargil', name: 'Kargil', region: 'Ladakh', blurb: 'Drass, the war memorial, Suru valley', open: [4, 11], rate: 0.8, weight: 1 },
  { id: 'leh', name: 'Leh', region: 'Ladakh', blurb: 'Monasteries, Shanti Stupa, old bazaar', open: [4, 11], rate: 1.15, weight: 3 },
  { id: 'nubra', name: 'Nubra Valley', region: 'Ladakh', blurb: 'Khardung La, dunes, Diskit', open: [5, 10], rate: 1.05, weight: 2 },
  { id: 'pangong', name: 'Pangong Lake', region: 'Ladakh', blurb: 'A lake that changes colour by the hour', open: [5, 10], rate: 1.1, weight: 1 },
];

// rate = per room, per night, before the place multiplier (rooms sleep 2)
const STAYS = [
  { id: 'homestay', name: 'Homestays and guesthouses', note: 'Local families, home cooking', rate: 2800 },
  { id: 'comfort', name: 'Comfort hotels', note: 'Well-reviewed three and four star stays', rate: 5200 },
  { id: 'luxury', name: 'Luxury and houseboats', note: 'Heritage houseboats, premium resorts', rate: 10500 },
];

// price = per person; needs = a place that must be on the route
const EXPERIENCES = [
  { id: 'shikara', name: 'Shikara ride on Dal Lake', price: 1200, months: [1, 12], needs: 'srinagar' },
  { id: 'wazwan', name: 'Wazwan dinner with a local family', price: 2500, months: [1, 12], needs: 'srinagar' },
  { id: 'saffron', name: 'Saffron harvest walk, Pampore', price: 1500, months: [10, 11], needs: 'srinagar' },
  { id: 'ski', name: 'Ski day with a guide', price: 4500, months: [12, 3], needs: 'gulmarg' },
  { id: 'aru', name: 'Aru Valley pony trek', price: 1800, months: [4, 10], needs: 'pahalgam' },
  { id: 'drass', name: 'Drass and Kargil War Memorial', price: 1500, months: [4, 11], needs: 'kargil' },
  { id: 'rafting', name: 'River rafting on the Indus', price: 3000, months: [6, 9], needs: 'leh' },
  { id: 'camel', name: 'Camel safari in the Nubra dunes', price: 3000, months: [5, 10], needs: 'nubra' },
  { id: 'camp', name: 'Night in a lakeside camp', price: 4000, months: [5, 10], needs: 'pangong' },
];

const CAB_PER_DAY = 5200; // one private vehicle seats up to 4 travellers
const DEFAULTS = {
  places: ['srinagar', 'gulmarg', 'pahalgam'],
  month: 6,
  days: 7,
  travellers: 2,
  stay: 'comfort',
  exp: ['shikara'],
};

/* ------------------------------ helpers ----------------------------- */

const inRange = (m, [from, to]) => (from <= to ? m >= from && m <= to : m >= from || m <= to);
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const round500 = (n) => Math.round(n / 500) * 500;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const joinNames = (names) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

// Every stop gets one night; the rest go to the places worth lingering in.
function allocateNights(places, totalNights) {
  if (!places.length) return [];
  const nights = places.map(() => 1);
  const order = places.map((_, i) => i).sort((a, b) => places[b].weight - places[a].weight);
  let left = totalNights - places.length;
  for (let k = 0; left > 0; k += 1, left -= 1) nights[order[k % order.length]] += 1;
  return nights;
}

const ring =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A33D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1B2A]';

const Step = ({ n, title, hint, children }) => (
  <li className="relative">
    <div className="mb-5 flex items-start gap-4">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8A33D]/60 text-sm font-semibold text-[#E8A33D]">
        {n}
      </span>
      <div>
        <h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3>
        {hint && <p className="mt-1 text-sm text-[#9FB3C1]">{hint}</p>}
      </div>
    </div>
    <div className="sm:pl-12">{children}</div>
  </li>
);

/* ----------------------------- component ---------------------------- */

const TripBuilder = () => {
  const [selected, setSelected] = useState(DEFAULTS.places);
  const [month, setMonth] = useState(DEFAULTS.month);
  const [daysRaw, setDaysRaw] = useState(DEFAULTS.days);
  const [travellers, setTravellers] = useState(DEFAULTS.travellers);
  const [stayId, setStayId] = useState(DEFAULTS.stay);
  const [expIds, setExpIds] = useState(DEFAULTS.exp);

  const trip = useMemo(() => {
    const places = PLACES.filter((p) => selected.includes(p.id)); // keeps route order
    const minDays = Math.max(3, places.length + 1);
    const days = Math.min(15, Math.max(daysRaw, minDays));
    const nights = allocateNights(places, days - 1);
    const stay = STAYS.find((s) => s.id === stayId);

    const expStatus = (e) => {
      if (!selected.includes(e.needs)) {
        return { ok: false, reason: `Add ${PLACES.find((p) => p.id === e.needs).name} to your route` };
      }
      if (!inRange(month, e.months)) {
        return { ok: false, reason: `Runs ${MON[e.months[0] - 1]} to ${MON[e.months[1] - 1]}` };
      }
      return { ok: true, reason: '' };
    };
    const activeExp = EXPERIENCES.filter((e) => expIds.includes(e.id) && expStatus(e).ok);

    const rooms = Math.ceil(travellers / 2);
    const vehicles = Math.ceil(travellers / 4);
    const stayCost = places.reduce((sum, p, i) => sum + stay.rate * p.rate * nights[i] * rooms, 0);
    const total =
      stayCost + vehicles * CAB_PER_DAY * days + activeExp.reduce((s, e) => s + e.price, 0) * travellers;

    const monthStatus = (m) => {
      if (!places.length) return 'none';
      const open = places.filter((p) => inRange(m, p.open)).length;
      return open === places.length ? 'all' : open === 0 ? 'blocked' : 'partial';
    };

    return {
      places,
      minDays,
      days,
      nights,
      stay,
      expStatus,
      activeExp,
      rooms,
      low: round500((total * 0.92) / travellers),
      high: round500((total * 1.1) / travellers),
      closed: places.filter((p) => !inRange(month, p.open)),
      monthStatus,
    };
  }, [selected, month, daysRaw, travellers, stayId, expIds]);

  const { places, days, nights, closed } = trip;
  const ready = places.length > 0;

  const toggle = (list, setList, id) =>
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const reset = () => {
    setSelected(DEFAULTS.places);
    setMonth(DEFAULTS.month);
    setDaysRaw(DEFAULTS.days);
    setTravellers(DEFAULTS.travellers);
    setStayId(DEFAULTS.stay);
    setExpIds(DEFAULTS.exp);
  };

  const query = new URLSearchParams({
    places: places.map((p) => p.id).join(','),
    days: String(days),
    travellers: String(travellers),
    month: String(month),
    stay: stayId,
    experiences: trip.activeExp.map((e) => e.id).join(','),
  }).toString();

  const monthNote = !ready
    ? 'Pick a place to see which months suit your route.'
    : closed.length === 0
      ? `Every stop on your route is usually reachable in ${FULL[month - 1]}.`
      : `${joinNames(closed.map((p) => p.name))} ${closed.length > 1 ? 'are' : 'is'} usually hard to reach in ${FULL[month - 1]}. Choose another month or swap ${closed.length > 1 ? 'them' : 'it'} out.`;

  const barColor = { all: 'bg-emerald-400', partial: 'bg-amber-400', blocked: 'bg-rose-400', none: 'bg-white/20' };
  const barLabel = { all: 'all stops reachable', partial: 'some stops hard to reach', blocked: 'stops hard to reach', none: 'no places picked' };

  return (
    <section id="customize-trip" className="relative isolate overflow-hidden bg-[#0D1B2A] px-4 py-16 text-[#EEF3F6] sm:px-8 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[#2B6F7E]/25 blur-3xl"
      />

      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Build a Himalayan journey around you.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9FB3C1] sm:text-lg">
            Choose your destinations, dates, stays and experiences. Your route and price estimate update as you go.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* ------------------------- builder ------------------------- */}
          <ol className="space-y-14">
            <Step n="1" title="Where do you want to go?" hint="Pick as many as you like. We order them into a sensible route.">
              {['Kashmir', 'Ladakh'].map((region) => (
                <div key={region} className="mb-6 last:mb-0">
                  <p className="mb-3 text-sm font-medium text-[#9FB3C1]">{region}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {PLACES.filter((p) => p.region === region).map((p) => {
                      const on = selected.includes(p.id);
                      const shut = !inRange(month, p.open);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(selected, setSelected, p.id)}
                          className={`group relative rounded-2xl border p-4 text-left motion-safe:transition ${ring} ${
                            on ? 'border-[#E8A33D] bg-[#E8A33D]/10' : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                          }`}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span className="font-semibold text-white">{p.name}</span>
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full border motion-safe:transition ${
                                on ? 'border-[#E8A33D] bg-[#E8A33D] text-[#0D1B2A]' : 'border-white/25 text-transparent'
                              }`}
                            >
                              <Check size={12} strokeWidth={3} aria-hidden="true" />
                            </span>
                          </span>
                          <span className="mt-1 block text-sm text-[#9FB3C1]">{p.blurb}</span>
                          {shut && (
                            <span className="mt-2 block text-xs font-medium text-rose-300">
                              Usually hard to reach in {MON[month - 1]}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </Step>

            <Step n="2" title="When, for how long, and with whom?" hint="The bar under each month shows how many of your stops are reachable.">
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-12" role="group" aria-label="Travel month">
                {MON.map((label, i) => {
                  const m = i + 1;
                  const status = trip.monthStatus(m);
                  const on = month === m;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      aria-label={`${FULL[i]}: ${barLabel[status]}`}
                      onClick={() => setMonth(m)}
                      className={`rounded-xl border px-1 pb-2 pt-2.5 text-sm font-medium motion-safe:transition ${ring} ${
                        on ? 'border-[#E8A33D] bg-[#E8A33D]/10 text-white' : 'border-white/10 text-[#C5D3DD] hover:border-white/30'
                      }`}
                    >
                      {label}
                      <span className={`mx-auto mt-2 block h-1 w-6 rounded-full ${barColor[status]}`} />
                    </button>
                  );
                })}
              </div>
              <p aria-live="polite" className="mt-3 min-h-[2.5rem] text-sm leading-relaxed text-[#9FB3C1]">
                {monthNote}
              </p>

              <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <label htmlFor="tb-days" className="text-sm font-medium text-white">
                      Trip length
                    </label>
                    <span className="text-sm text-[#9FB3C1]">
                      {plural(days, 'day')}, {plural(days - 1, 'night')}
                    </span>
                  </div>
                  <input
                    id="tb-days"
                    type="range"
                    min={trip.minDays}
                    max={15}
                    value={days}
                    onChange={(e) => setDaysRaw(Number(e.target.value))}
                    className="w-full accent-[#E8A33D]"
                  />
                  {days === trip.minDays && places.length > 0 && (
                    <p className="mt-1 text-xs text-[#9FB3C1]">
                      {plural(places.length, 'stop')} need at least {plural(trip.minDays, 'day')}.
                    </p>
                  )}
                </div>

                <div>
                  <p id="tb-trav" className="mb-2 text-sm font-medium text-white">
                    Travellers
                  </p>
                  <div className="flex items-center gap-3" role="group" aria-labelledby="tb-trav">
                    <button
                      type="button"
                      aria-label="Fewer travellers"
                      disabled={travellers <= 1}
                      onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/15 hover:border-white/40 disabled:opacity-30 ${ring}`}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center text-lg font-semibold tabular-nums text-white" aria-live="polite">
                      {travellers}
                    </span>
                    <button
                      type="button"
                      aria-label="More travellers"
                      disabled={travellers >= 12}
                      onClick={() => setTravellers((t) => Math.min(12, t + 1))}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/15 hover:border-white/40 disabled:opacity-30 ${ring}`}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </Step>

            <Step n="3" title="How do you like to stay?" hint="Rooms sleep two. Prices below are per room, per night.">
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Stay style">
                {STAYS.map((s) => {
                  const on = stayId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setStayId(s.id)}
                      className={`rounded-2xl border p-4 text-left motion-safe:transition ${ring} ${
                        on ? 'border-[#E8A33D] bg-[#E8A33D]/10' : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <span className="block font-semibold text-white">{s.name}</span>
                      <span className="mt-1 block text-sm text-[#9FB3C1]">{s.note}</span>
                      <span className="mt-3 block text-sm font-medium text-[#E8A33D]">from {inr(s.rate)}</span>
                    </button>
                  );
                })}
              </div>
            </Step>

            <Step n="4" title="What should fill your days?" hint="Experiences unlock when they fit your route and your month.">
              <div className="grid gap-3 sm:grid-cols-2">
                {EXPERIENCES.map((e) => {
                  const { ok, reason } = trip.expStatus(e);
                  const on = ok && expIds.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      aria-pressed={on}
                      aria-disabled={!ok}
                      onClick={() => ok && toggle(expIds, setExpIds, e.id)}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left motion-safe:transition ${ring} ${
                        !ok
                          ? 'cursor-not-allowed border-white/5 bg-white/[0.01] opacity-50'
                          : on
                            ? 'border-[#E8A33D] bg-[#E8A33D]/10'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <span>
                        <span className="block font-medium text-white">{e.name}</span>
                        <span className="mt-1 block text-sm text-[#9FB3C1]">
                          {ok ? `${inr(e.price)} per person` : reason}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          on ? 'border-[#E8A33D] bg-[#E8A33D] text-[#0D1B2A]' : 'border-white/25 text-transparent'
                        }`}
                      >
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </Step>
          </ol>

          {/* ------------------------- summary ------------------------- */}
          <aside className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-md lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Your trip</h3>
                <p className="mt-1 text-sm text-[#9FB3C1]">
                  {FULL[month - 1]}, {plural(days, 'day')}, {plural(travellers, 'traveller')}
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs text-[#9FB3C1] hover:text-white ${ring}`}
              >
                <RotateCcw size={13} aria-hidden="true" /> Start over
              </button>
            </div>

            {ready ? (
              <ol className="relative mt-6 ml-1.5 border-l border-white/15">
                {places.map((p, i) => {
                  const shut = !inRange(month, p.open);
                  return (
                    <li key={p.id} className="relative pb-5 pl-5 last:pb-0">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${shut ? 'bg-rose-400' : 'bg-[#E8A33D]'}`}
                      />
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-medium text-white">{p.name}</span>
                        <span className="text-sm tabular-nums text-[#9FB3C1]">{plural(nights[i], 'night')}</span>
                      </div>
                      {shut && <p className="mt-0.5 text-xs text-rose-300">Usually hard to reach in {MON[month - 1]}</p>}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-6 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-[#9FB3C1]">
                Pick at least one place to see your route and estimate.
              </p>
            )}

            {trip.activeExp.length > 0 && (
              <p className="mt-5 text-sm leading-relaxed text-[#9FB3C1]">
                <span className="text-white">Experiences:</span> {joinNames(trip.activeExp.map((e) => e.name))}
              </p>
            )}

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-sm text-[#9FB3C1]">Estimated per person</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-white" aria-live="polite">
                {ready ? `${inr(trip.low)} to ${inr(trip.high)}` : 'Not yet'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#9FB3C1]">
                Includes {trip.stay.name.toLowerCase()} in {plural(trip.rooms, 'room')}, a private cab and your
                experiences. Flights are not included.
              </p>
            </div>

            <a
              href={ready ? `/customize-trip?${query}` : '#customize-trip'}
              aria-disabled={!ready}
              tabIndex={ready ? 0 : -1}
              onClick={(e) => !ready && e.preventDefault()}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold motion-safe:transition ${ring} ${
                ready
                  ? 'bg-[#E8A33D] text-[#0D1B2A] hover:bg-[#F0B558]'
                  : 'cursor-not-allowed bg-white/10 text-white/40'
              }`}
            >
              <Compass size={18} aria-hidden="true" /> Get my personalised quote
            </a>

            <ul className="mt-5 space-y-2 text-xs text-[#9FB3C1]">
              <li className="flex items-center gap-2">
                <MapPin size={14} aria-hidden="true" className="shrink-0" /> Kashmir and Ladakh, planned by local travel experts
              </li>
              <li className="flex items-center gap-2">
                <Sparkles size={14} aria-hidden="true" className="shrink-0" /> Your final quote is based on your preferences
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default TripBuilder;