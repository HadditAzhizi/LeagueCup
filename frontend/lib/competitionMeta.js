/** Format team names into a compact participant list within a character budget. */
export function formatParticipants(teams = [], maxChars = 160) {
  const names = teams.map((t) => t?.name).filter(Boolean);
  if (names.length === 0) return '';

  const shown = [];
  let len = 0;
  for (const name of names) {
    const nextLen = len + (shown.length ? 2 : 0) + name.length;
    if (shown.length >= 2 && nextLen > maxChars) break;
    shown.push(name);
    len = nextLen;
  }

  const rest = names.length - shown.length;
  return rest > 0 ? `${shown.join(', ')}, dan ${rest} lainnya` : shown.join(', ');
}

/** Build title, description, and share text for a league. */
export function buildLeagueMeta(league) {
  const seasonTag = league.season ? ` (${league.season})` : '';
  const seasonLabel = league.season ? ` (Musim ${league.season})` : '';
  const title = `${league.name}${seasonTag} — LeagueCup`;
  const shareTitle = `${league.name}${seasonTag}`;

  const played = league.matches.filter((m) => m.played).length;
  const format = league.settings?.doubleRoundRobin ? 'Kandang & tandang' : 'Satu putaran';
  const leader = played > 0 && league.standings?.[0]?.name ? `, Pemuncak: ${league.standings[0].name}` : '';
  const participants = formatParticipants(league.teams);

  const summary = `Kompetisi liga ${league.teams.length} tim (${played}/${league.matches.length} laga, ${format}${leader})`;
  const description = participants
    ? `${league.name}${seasonLabel} — ${summary}. Peserta: ${participants}.`
    : `${league.name}${seasonLabel} — ${summary}.`;

  return { title, shareTitle, description };
}

/** Build title, description, and share text for a cup. */
export function buildCupMeta(cup) {
  const seasonTag = cup.season ? ` (${cup.season})` : '';
  const seasonLabel = cup.season ? ` (Musim ${cup.season})` : '';
  const title = `${cup.name}${seasonTag} — LeagueCup`;
  const shareTitle = `${cup.name}${seasonTag}`;

  const real = cup.rounds.flatMap((r) => r.matches).filter((m) => !m.bye);
  const played = real.filter((m) => m.played).length;
  const championName = cup.championId ? cup.teams.find((t) => t.id === cup.championId)?.name : null;
  const currentRound = !championName
    ? cup.rounds.find((r) => r.matches.some((m) => !m.bye && !m.played))?.name
    : null;
  const status = championName ? `, Juara: ${championName}` : currentRound ? `, ${currentRound}` : '';
  const participants = formatParticipants(cup.teams);

  const summary = `Turnamen sistem gugur ${cup.teams.length} tim (${played}/${real.length} laga${status})`;
  const description = participants
    ? `${cup.name}${seasonLabel} — ${summary}. Peserta: ${participants}.`
    : `${cup.name}${seasonLabel} — ${summary}.`;

  return { title, shareTitle, description };
}

/** Convert { title, description } into Next.js Metadata with Open Graph & Twitter tags. */
export function toNextMetadata({ title, description }) {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: 'LeagueCup',
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}
