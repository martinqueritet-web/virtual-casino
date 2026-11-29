import { useEffect, useState } from "react";
import { api } from "../api";
import { fmt } from "../state";
import { TopBar, Avatar } from "../components/UI";

interface Row {
  rank: number;
  username: string;
  avatar: string;
  avatarColor: string;
  total: number;
  atTable: number;
  record: number;
  recordAt: number;
  me: boolean;
}
type By = "now" | "record";
const val = (p: Row, by: By) => (by === "record" ? p.record : p.total);
const fmtDay = (t: number) => {
  const d = new Date(t);
  return Date.now() - t < 60_000 ? "en ce moment" : `le ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
};

const MEDAL = ["#e8c766", "#c9ccd3", "#c98a52"]; // or, argent, bronze

export function LeaderboardPage() {
  const [by, setBy] = useState<By>(() => {
    try {
      return localStorage.getItem("vc_rank_by") === "record" ? "record" : "now";
    } catch {
      return "now";
    }
  });
  const [data, setData] = useState<{ by: By; players: Row[]; me: Row | null; count: number } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api(`/leaderboard?by=${by}`)
        .then((d) => alive && (setData(d), setError(false)))
        .catch(() => alive && setError(true));
    load();
    const t = setInterval(load, 30_000);
    try {
      localStorage.setItem("vc_rank_by", by);
    } catch {
      /* ignoré */
    }
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [by]);
  const shownBy: By = data?.by ?? by;

  const podium = data?.players.slice(0, 3) ?? [];
  const rest = data?.players.slice(3) ?? [];
  const meOutside = data?.me && !data.players.some((p) => p.me);

  return (
    <div className="deco-bg min-h-dvh">
      <TopBar title="Classement" />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6">
        <h1 className="font-marquee text-4xl text-gold-pale sm:text-5xl">Classement</h1>
        <div className="mt-4 inline-flex rounded-full border border-gold/25 bg-black/30 p-1" role="radiogroup" aria-label="Type de classement">
          {(
            [
              ["now", "Fortune actuelle"],
              ["record", "Record"],
            ] as [By, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              role="radio"
              aria-checked={by === id}
              onClick={() => setBy(id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${by === id ? "bg-gold text-velvet" : "text-gold-pale/70 hover:text-gold-pale"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-gold-pale/65">
          {by === "record"
            ? "La plus grosse fortune que chaque joueur a atteinte un jour, même s'il a tout reperdu depuis."
            : "Ce que chaque joueur possède maintenant : crédits du portefeuille et jetons posés sur une table de poker."}
          {data ? ` ${fmt(data.count)} joueur${data.count > 1 ? "s" : ""} classé${data.count > 1 ? "s" : ""}.` : ""}
        </p>

        {data?.me ? (
          <div className="panel mt-5 flex items-center gap-3 border-gold/50 px-4 py-3">
            <span className="font-marquee text-3xl tabular-nums text-gold">{data.me.rank}<sup className="text-base">{data.me.rank === 1 ? "er" : "e"}</sup></span>
            <span className="text-gold-pale/80">
              {shownBy === "record" ? (
                <>
                  Votre place, avec un record de <b className="text-gold-pale">{fmt(data.me.record)} VC</b> {fmtDay(data.me.recordAt)}
                </>
              ) : (
                <>
                  Votre place, avec <b className="text-gold-pale">{fmt(data.me.total)} VC</b>
                </>
              )}
            </span>
          </div>
        ) : data ? (
          <p className="panel mt-5 px-4 py-3 text-gold-pale/75">Jouez une première partie pour entrer dans le classement.</p>
        ) : null}

        {error && !data && <p className="mt-8 text-center text-gold-pale/60">Impossible de charger le classement. Réessayez dans un instant.</p>}
        {!data && !error && <p className="mt-8 text-center text-gold-pale/50">Chargement…</p>}

        {podium.length > 0 && (
          <section className="mt-8 grid grid-cols-3 items-end gap-2 sm:gap-4" aria-label="Podium">
            {[1, 0, 2].map((i) => {
              const p = podium[i];
              if (!p) return <div key={i} />;
              const h = ["h-28 sm:h-36", "h-20 sm:h-28", "h-14 sm:h-20"][i];
              return (
                <div key={i} className="flex min-w-0 flex-col items-center">
                  <Avatar emoji={p.avatar} color={p.avatarColor} size={i === 0 ? 64 : 52} />
                  <span className={`mt-1.5 max-w-full truncate text-center text-sm font-semibold sm:text-base ${p.me ? "text-gold" : "text-gold-pale"}`}>{p.username}</span>
                  <span className="text-xs tabular-nums text-gold-pale/70 sm:text-sm">{fmt(val(p, shownBy))} VC</span>
                  <div className={`mt-2 grid w-full place-items-start justify-center rounded-t-xl pt-2 ${h}`} style={{ background: `linear-gradient(to bottom, ${MEDAL[i]}, ${MEDAL[i]}33)` }}>
                    <span className="font-marquee text-2xl text-velvet sm:text-3xl">{p.rank}</span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {rest.length > 0 && (
          <ol className="panel mt-4 divide-y divide-gold/10 p-0">
            {rest.map((p) => (
              <RowItem key={`${p.rank}-${p.username}`} p={p} by={shownBy} />
            ))}
            {meOutside && data?.me && (
              <>
                <li className="px-4 py-1 text-center text-gold-pale/40">⋯</li>
                <RowItem p={data.me} by={shownBy} />
              </>
            )}
          </ol>
        )}
        {rest.length === 0 && meOutside && data?.me && (
          <ol className="panel mt-4 p-0">
            <RowItem p={data.me} by={shownBy} />
          </ol>
        )}
      </main>
    </div>
  );
}

function RowItem({ p, by }: { p: Row; by: By }) {
  return (
    <li className={`flex items-center gap-3 px-4 py-2.5 ${p.me ? "bg-gold/10" : ""}`}>
      <span className="w-8 shrink-0 text-right tabular-nums text-gold-pale/60">{p.rank}</span>
      <Avatar emoji={p.avatar} color={p.avatarColor} size={34} />
      <span className={`min-w-0 flex-1 truncate ${p.me ? "font-semibold text-gold" : "text-gold-pale"}`}>
        {p.username}
        {p.me && <span className="ml-1.5 text-xs font-normal text-gold-pale/60">(vous)</span>}
      </span>
      <span className="shrink-0 text-right tabular-nums text-gold-pale">
        {fmt(val(p, by))} VC
        {by === "record" ? (
          <span className="block text-[11px] text-gold-pale/45">{fmtDay(p.recordAt)}</span>
        ) : (
          p.atTable > 0 && <span className="block text-[11px] text-gold-pale/45">dont {fmt(p.atTable)} sur une table</span>
        )}
      </span>
    </li>
  );
}
