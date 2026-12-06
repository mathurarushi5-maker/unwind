import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { assetUrl, ITEMS, itemById, packById, roomColor, surfaceById } from '../assets/manifest';
import { Board, type BoardHandle } from '../components/Board';
import { Icon } from '../components/Icon';
import { Tray } from '../components/Tray';
import { play } from '../lib/sound';
import { saveImage } from '../lib/share';
import { LEVELS, levelById } from '../levels';
import { newUid, useGame, type Placed } from '../store';

export type DecorateTarget = { kind: 'level'; levelId: string } | { kind: 'free'; surfaceId: string };

interface Props {
  target: DecorateTarget;
  onExit: () => void;
  onOpenLevel: (levelId: string) => void;
}

const EMPTY: Placed[] = [];

export function Decorate({ target, onExit, onOpenLevel }: Props) {
  const level = target.kind === 'level' ? levelById.get(target.levelId)! : null;
  const surface = surfaceById.get(target.kind === 'level' ? level!.surfaceId : target.surfaceId)!;
  const key = level ? level.id : `free:${surface.id}`;

  const items = useGame((s) => s.layouts[key] ?? EMPTY);
  const packs = useGame((s) => s.packs);
  const completed = useGame((s) => s.completed);
  const sound = useGame((s) => s.sound);
  const { setLayout, completeLevel, toggleSound } = useGame.getState();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{ pack: string | null } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const history = useRef<Placed[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const boardRef = useRef<BoardHandle>(null);

  useEffect(() => {
    history.current = [];
    setCanUndo(false);
    setSelectedId(null);
    setCelebration(null);
  }, [key]);

  const commit = useCallback(
    (next: Placed[]) => {
      history.current.push(useGame.getState().layouts[key] ?? EMPTY);
      if (history.current.length > 60) history.current.shift();
      setCanUndo(true);
      setLayout(key, next);
    },
    [key, setLayout],
  );

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (!prev) return;
    setLayout(key, prev);
    setCanUndo(history.current.length > 0);
    setSelectedId(null);
  }, [key, setLayout]);

  const addItem = (assetId: string, x?: number, y?: number) => {
    const asset = itemById.get(assetId);
    if (!asset) return;
    const spread = Math.min(surface.width, surface.height) * 0.3;
    const jitter = () => (Math.random() - 0.5) * spread;
    const size = Math.min(surface.width, surface.height) * 0.22;
    const item: Placed = {
      uid: newUid(),
      assetId,
      x: x ?? surface.width / 2 + jitter(),
      y: y ?? (asset.type === 'charm' ? surface.height * 0.3 : surface.height / 2) + jitter(),
      rotation: asset.type === 'sticker' ? Math.round((Math.random() - 0.5) * 16) : 0,
      scale: +(size / Math.max(asset.width, asset.height)).toFixed(3),
    };
    commit([...items, item]);
    setSelectedId(item.uid);
    play(asset.type === 'magnet' ? 'click' : asset.type === 'charm' ? 'chime' : 'stick');
  };

  const updateItem = (next: Placed) => commit(items.map((i) => (i.uid === next.uid ? next : i)));

  const removeSelected = useCallback(() => {
    if (!selectedId) return;
    commit(items.filter((i) => i.uid !== selectedId));
    setSelectedId(null);
    play('peel');
  }, [commit, items, selectedId]);

  const reorder = (dir: 1 | -1) => {
    const idx = items.findIndex((i) => i.uid === selectedId);
    if (idx < 0) return;
    const to = Math.max(0, Math.min(items.length - 1, idx + dir));
    if (to === idx) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(to, 0, moved);
    commit(next);
  };

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const exportPicture = async () => {
    setSelectedId(null);
    const blob = await boardRef.current?.exportImage();
    if (!blob) return flash('Could not make a picture this time. Try again in a moment.');
    const result = await saveImage(blob, `unwind-${key.replace(':', '-')}.png`);
    if (result === 'downloaded') flash('Picture saved to your downloads.');
  };

  const finish = () => {
    if (!level) return;
    setSelectedId(null);
    const pack = completeLevel(level.id);
    setCelebration({ pack });
    play('celebrate');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        removeSelected();
      } else if (e.key === 'Escape') setSelectedId(null);
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [removeSelected, selectedId, undo]);

  const count = items.length;
  const goalMet = level ? count >= level.goal : false;
  const nextLevel = level ? LEVELS[LEVELS.findIndex((l) => l.id === level.id) + 1] : undefined;
  const alreadyDone = level ? completed.includes(level.id) : false;

  return (
    <div className="decorate" style={{ '--room': roomColor(surface.id) } as CSSProperties}>
      <header className="decorate-head">
        <button className="icon-btn" onClick={onExit} aria-label="Back to the cottage">
          <Icon name="back" />
        </button>
        <div className="decorate-title">
          <h1>{level ? level.title : surface.name}</h1>
          <p className="handwritten">{level ? level.prompt : 'Free decorate. Anything you have collected, anywhere you like.'}</p>
        </div>
        <button className="icon-btn" onClick={toggleSound} aria-label={sound ? 'Mute sounds' : 'Turn sounds on'} aria-pressed={!sound}>
          <Icon name={sound ? 'sound' : 'mute'} />
        </button>
      </header>

      <div className="decorate-body">
        <div className="stage-col">
          <div className="toolbar" role="toolbar" aria-label="Arrange">
            <button className="tool" onClick={undo} disabled={!canUndo}>
              <Icon name="undo" /> <span>Undo</span>
            </button>
            <button className="tool" onClick={() => reorder(1)} disabled={!selectedId}>
              <Icon name="up" /> <span>Forward</span>
            </button>
            <button className="tool" onClick={() => reorder(-1)} disabled={!selectedId}>
              <Icon name="down" /> <span>Back</span>
            </button>
            <button className="tool" onClick={removeSelected} disabled={!selectedId}>
              <Icon name="trash" /> <span>Peel off</span>
            </button>
            <span className="toolbar-spacer" />
            <button className="tool tool--accent" onClick={exportPicture} disabled={count === 0}>
              <Icon name="camera" /> <span>Save picture</span>
            </button>
          </div>
          <div className="board-wrap">
            <Board
              ref={boardRef}
              surface={surface}
              items={items}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={updateItem}
              onDropAsset={(id, x, y) => addItem(id, x, y)}
            />
            {count === 0 && (
              <p className="board-hint handwritten">Tap a sticker, magnet or charm to place it, then drag it anywhere.</p>
            )}
            {toast && (
              <p className="toast" role="status">
                {toast}
              </p>
            )}
          </div>
        </div>

        <aside className="side">
          {celebration && level ? (
            <section className="celebrate" aria-live="polite">
              <h2>How lovely.</h2>
              <p>{level.title} is finished. It will stay just like this whenever you come back.</p>
              {celebration.pack && (
                <div className="reward">
                  <p className="handwritten">New in your sticker tin: {packById.get(celebration.pack)?.name}</p>
                  <div className="reward-row">
                    {ITEMS.filter((i) => i.pack === celebration.pack)
                      .slice(0, 6)
                      .map((i, n) => (
                        <img key={i.id} src={assetUrl(i.file)} alt={i.name} style={{ animationDelay: `${n * 70}ms` }} />
                      ))}
                  </div>
                </div>
              )}
              <div className="celebrate-actions">
                <button className="btn btn--primary" onClick={exportPicture}>
                  Save a picture
                </button>
                {nextLevel ? (
                  <button className="btn" onClick={() => onOpenLevel(nextLevel.id)}>
                    Next: {nextLevel.title}
                  </button>
                ) : (
                  <button className="btn" onClick={onExit}>
                    Back to the cottage
                  </button>
                )}
                <button className="btn btn--quiet" onClick={() => setCelebration(null)}>
                  Keep decorating
                </button>
              </div>
            </section>
          ) : (
            <>
              <Tray unlockedPacks={packs} onAdd={(id) => addItem(id)} />
              {level && (
                <footer className="progress">
                  <p>
                    {goalMet
                      ? alreadyDone
                        ? 'Finished. Keep adding as long as you like.'
                        : 'Looking cozy. Finish whenever it feels right.'
                      : `${count} of ${level.goal} keepsakes placed. No rush.`}
                  </p>
                  {!alreadyDone && (
                    <button className="btn btn--primary" disabled={!goalMet} onClick={finish}>
                      I’m happy with it
                    </button>
                  )}
                </footer>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
