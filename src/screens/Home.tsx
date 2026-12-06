import { assetUrl, ITEMS, PACKS, roomColor, SURFACES, surfaceById } from '../assets/manifest';
import { Icon } from '../components/Icon';
import { isLevelOpen, LEVELS } from '../levels';
import { useGame } from '../store';

interface Props {
  onOpenLevel: (levelId: string) => void;
  onOpenFree: (surfaceId: string) => void;
}

export function Home({ onOpenLevel, onOpenFree }: Props) {
  const completed = useGame((s) => s.completed);
  const packs = useGame((s) => s.packs);
  const layouts = useGame((s) => s.layouts);
  const resetProgress = useGame((s) => s.resetProgress);
  const allDone = completed.length === LEVELS.length;

  return (
    <div className="home">
      <header className="home-head">
        <h1 className="brand">Unwind</h1>
        <p className="handwritten tagline">a cosy little place to slow down</p>
        <p className="lede">
          Decorate a fridge, a journal and a desk with stickers, magnets and charms. There are no timers and nothing to get
          wrong. Finish a room to open a new pack of keepsakes.
        </p>
      </header>

      <section className="chapters" aria-labelledby="chapters-title">
        <h2 id="chapters-title">The cottage</h2>
        <ol className="chapter-list">
          {LEVELS.map((level, i) => {
            const open = isLevelOpen(level.id, completed);
            const done = completed.includes(level.id);
            const started = (layouts[level.id]?.length ?? 0) > 0;
            const surface = surfaceById.get(level.surfaceId)!;
            const prev = LEVELS[i - 1];
            return (
              <li key={level.id} className={`chapter${open ? '' : ' chapter--locked'}${done ? ' chapter--done' : ''}`}>
                <button className="chapter-btn" disabled={!open} onClick={() => onOpenLevel(level.id)}>
                  <span className="card-art" style={{ background: roomColor(surface.id) }}>
                    <span className="chapter-num">{i + 1}</span>
                    <img src={assetUrl(surface.file)} alt="" />
                  </span>
                  <span className="chapter-text">
                    <span className="chapter-title">{level.title}</span>
                    <span className="chapter-prompt handwritten">{level.prompt}</span>
                    <span className={`chapter-status pill${done ? ' pill--done' : open ? ' pill--open' : ''}`}>
                      {done ? (
                        <>
                          <Icon name="check" size={16} /> Finished · open to keep decorating
                        </>
                      ) : open ? (
                        started ? 'Continue where you left off' : 'Begin'
                      ) : (
                        <>
                          <Icon name="lock" size={16} /> Opens after {prev?.title}
                        </>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {allDone && <p className="handwritten all-done">Every room is finished. The whole cottage is yours to play in.</p>}
      </section>

      <section className="free" aria-labelledby="free-title">
        <h2 id="free-title">Free decorate</h2>
        <p className="section-note">Bags, phones, the almirah, your bedroom wall. Use every pack you have collected.</p>
        <ul className="surface-strip">
          {SURFACES.map((s) => (
            <li key={s.id}>
              <button className="surface-btn" onClick={() => onOpenFree(s.id)}>
                <span className="surface-thumb" style={{ background: roomColor(s.id) }}>
                  <img src={assetUrl(s.file)} alt="" />
                </span>
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="tin" aria-labelledby="tin-title">
        <h2 id="tin-title">Your sticker tin</h2>
        <ul className="tin-list">
          {PACKS.map((pack) => {
            const have = packs.includes(pack.id);
            return (
              <li key={pack.id} className={have ? 'tin-pack' : 'tin-pack tin-pack--locked'}>
                <div className="tin-art" aria-hidden="true">
                  {ITEMS.filter((i) => i.pack === pack.id)
                    .slice(0, 4)
                    .map((i) => (
                      <img key={i.id} src={assetUrl(i.file)} alt="" />
                    ))}
                </div>
                <div>
                  <h3>{pack.name}</h3>
                  <p>{have ? pack.blurb : 'Still wrapped in brown paper.'}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="home-foot">
        <details>
          <summary>Art credits</summary>
          <p>
            All art in this version is original and was generated for Unwind. It is released as CC0 (public domain). Each
            asset's source and license are listed in <code>ASSETS.md</code>.
          </p>
        </details>
        <button
          className="btn btn--quiet"
          onClick={() => {
            if (window.confirm('Start over? This clears every decoration and unlocked pack on this device.')) resetProgress();
          }}
        >
          Start over
        </button>
      </footer>
    </div>
  );
}
