import { cache } from 'react';
import { getCupDetail } from '@/lib/server/service';
import { buildCupMeta, toNextMetadata } from '@/lib/competitionMeta';
import CupDetailClient from './CupDetailClient';

export const dynamic = 'force-dynamic';

const fetchCup = cache(async (id) => {
  try {
    return { cup: await getCupDetail(id), error: '' };
  } catch (err) {
    return { cup: null, error: err?.message || 'Gagal memuat cup' };
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { cup } = await fetchCup(id);
  if (!cup) {
    return toNextMetadata({
      title: 'Cup tidak ditemukan — LeagueCup',
      description: 'Kompetisi cup tidak ditemukan di LeagueCup.',
    });
  }
  return toNextMetadata(buildCupMeta(cup));
}

export default async function CupDetailPage({ params }) {
  const { id } = await params;
  const { cup, error } = await fetchCup(id);
  return <CupDetailClient id={id} initialCup={cup} initialError={error} />;
}
