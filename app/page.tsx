import Home from '@/components/home/Home';
import { getPostcards } from '@/lib/data';

export const revalidate = 300;

export default async function Page() {
  const postcards = await getPostcards();
  return <Home postcards={postcards} />;
}
