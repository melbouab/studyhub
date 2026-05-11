'use client';

// The (main)/layout.tsx handles the auth guard, so this page only
// needs to render the content — no redundant useEffect redirect needed.

import Feed       from '@/components/Feed';
import RightPanel from '@/components/RightPanel';

export default function FeedPage() {
  return (
    <>
      <Feed />
      <RightPanel />
    </>
  );
}
