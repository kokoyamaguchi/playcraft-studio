import { Suspense } from 'react';
import ResultPage from '@/components/ResultPage';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResultPage />
    </Suspense>
  );
}
