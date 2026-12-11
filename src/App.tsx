import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Journey } from '@/routes/Journey';
import { Quick } from '@/routes/Quick';
import { MobileGate } from '@/routes/MobileGate';
import { useJourneyStore } from '@/state/useJourneyStore';
import { useEffect } from 'react';

export default function App() {
  const isDesktop = useJourneyStore((s) => s.isDesktop);

  // keep store flags fresh
  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onD = () => useJourneyStore.setState({ isDesktop: mqDesktop.matches });
    const onM = () => useJourneyStore.setState({ reducedMotion: mqMotion.matches });
    mqDesktop.addEventListener('change', onD);
    mqMotion.addEventListener('change', onM);
    return () => {
      mqDesktop.removeEventListener('change', onD);
      mqMotion.removeEventListener('change', onM);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={isDesktop ? <Journey /> : <MobileGate />}
        />
        <Route path="/quick" element={<Quick />} />
        <Route path="*" element={<Quick />} />
      </Routes>
    </BrowserRouter>
  );
}
