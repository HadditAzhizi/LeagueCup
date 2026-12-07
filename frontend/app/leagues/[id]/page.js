import { cache } from 'react';
import { getLeagueDetail } from '@/lib/server/service';
import { buildLeagueMeta, toNextMetadata } from '@/lib/competitionMeta';
import LeagueDetailClient from './LeagueDetailClient';

export const dynamic = 'force-dynamic';

const fetchLeague = cache(async (id) => {
  try {
    return { league: await getLeagueDetail(id), error: '' };
  } catch (err) {
    return { league: null, error: err?.message || 'Gagal memuat liga' };
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { league } = await fetchLeague(id);
  if (!league) {
    return toNextMetadata({
      title: 'Liga tidak ditemukan — LeagueCup',
      description: 'Kompetisi liga tidak ditemukan di LeagueCup.',
    });
  }
  return toNextMetadata(buildLeagueMeta(league));
}

export default async function LeagueDetailPage({ params }) {
  const { id } = await params;
  const { league, error } = await fetchLeague(id);
  return <LeagueDetailClient id={id} initialLeague={league} initialError={error} />;
}
