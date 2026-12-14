import { useEffect, useState } from 'react';
import { surfaceById } from './assets/manifest';
import { levelById } from './levels';
import { Decorate, type DecorateTarget } from './screens/Decorate';
import { Home } from './screens/Home';

type Route = { screen: 'home' } | ({ screen: 'decorate' } & DecorateTarget);

// Routes live in the URL hash so the browser/Android back button works.
const parse = (hash: string): Route => {
  const [kind, id] = hash.replace(/^#\/?/, '').split('/');
  if (kind === 'level' && levelById.has(id)) return { screen: 'decorate', kind: 'level', levelId: id };
  if (kind === 'free' && surfaceById.has(id)) return { screen: 'decorate', kind: 'free', surfaceId: id };
  return { screen: 'home' };
};

export default function App() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const go = (hash: string) => {
    window.location.hash = hash;
  };

  if (route.screen === 'decorate') {
    const key = route.kind === 'level' ? route.levelId : route.surfaceId;
    return <Decorate key={key} target={route} onExit={() => go('/')} onOpenLevel={(id) => go(`/level/${id}`)} />;
  }
  return <Home onOpenLevel={(id) => go(`/level/${id}`)} onOpenFree={(id) => go(`/free/${id}`)} />;
}
