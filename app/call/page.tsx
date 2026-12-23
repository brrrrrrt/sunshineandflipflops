import CallPage from '@/components/call/CallPage';

export const metadata = {
  title: 'Book a free call | Sunshine & Flip Flops',
  description: 'Pick a time for a free 20 to 30 minute call with Mary Augustine about your next trip.',
};

export default function Page() {
  return <CallPage trip="any" />;
}
