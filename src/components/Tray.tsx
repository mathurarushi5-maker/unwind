import { useState } from 'react';
import { assetUrl, ITEMS, PACKS, type ItemType } from '../assets/manifest';
import { LEVELS } from '../levels';

const TABS: { type: ItemType; label: string }[] = [
  { type: 'sticker', label: 'Stickers' },
  { type: 'magnet', label: 'Magnets' },
  { type: 'charm', label: 'Charms' },
];

interface TrayProps {
  unlockedPacks: string[];
  onAdd: (assetId: string) => void;
}

export function Tray({ unlockedPacks, onAdd }: TrayProps) {
  const [tab, setTab] = useState<ItemType>('sticker');

  return (
    <section className="tray" aria-label="Decorations">
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.type} role="tab" aria-selected={tab === t.type} className="tab" onClick={() => setTab(t.type)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="tray-scroll">
        {PACKS.map((pack) => {
          const items = ITEMS.filter((i) => i.pack === pack.id && i.type === tab);
          if (!items.length) return null;
          const unlocked = unlockedPacks.includes(pack.id);
          const source = LEVELS.find((l) => l.rewardPack === pack.id);
          return (
            <div key={pack.id} className={`pack${unlocked ? '' : ' pack--locked'}`}>
              <h3 className="pack-name">
                {pack.name}
                {!unlocked && source && <span className="pack-lock"> · finish “{source.title}” to open</span>}
              </h3>
              <ul className="pack-grid">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      className="swatch"
                      disabled={!unlocked}
                      draggable={unlocked}
                      onDragStart={(e) => e.dataTransfer.setData('text/unwind-asset', item.id)}
                      onClick={() => onAdd(item.id)}
                      aria-label={unlocked ? `Add ${item.name}` : `${item.name} (locked)`}
                      title={item.name}
                    >
                      <img src={assetUrl(item.file)} alt="" draggable={false} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
