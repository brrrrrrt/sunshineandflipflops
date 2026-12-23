import CallPage from '@/components/call/CallPage';

export const metadata = {
  title: 'Plan your honeymoon | Sunshine & Flip Flops',
  description: 'Pick a time that works for you both. A free 20 to 30 minute honeymoon call with Mary Augustine.',
};

export default function Page() {
  return <CallPage trip="honeymoon" />;
}
