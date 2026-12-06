import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Konva from 'konva';
import { Circle, Group, Image as KImage, Layer, Line, Stage, Transformer } from 'react-konva';
import { useRaster } from '../lib/useRaster';
import { assetUrl, itemById, type ItemAsset, type SurfaceAsset } from '../assets/manifest';
import { play } from '../lib/sound';
import type { Placed } from '../store';

const INK = '#4a2f2a';

const MAGNET_GRID = 24;
const CHARM_DROP = 26;

export interface BoardHandle {
  exportImage: () => Promise<Blob | null>;
  toSurface: (clientX: number, clientY: number) => { x: number; y: number } | null;
}

interface BoardProps {
  surface: SurfaceAsset;
  items: Placed[];
  selectedId: string | null;
  onSelect: (uid: string | null) => void;
  onChange: (item: Placed) => void;
  onDropAsset: (assetId: string, x: number, y: number) => void;
}

export const Board = forwardRef<BoardHandle, BoardProps>(function Board(
  { surface, items, selectedId, onSelect, onChange, onDropAsset },
  ref,
) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const nodes = useRef(new Map<string, Konva.Group>());
  const [size, setSize] = useState({ w: 0, h: 0 });
  const surfaceImg = useRaster(assetUrl(surface.file));

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = size.w < 520 ? 12 : 28;
  const fit = Math.max(0.05, Math.min((size.w - pad * 2) / surface.width, (size.h - pad * 2) / surface.height));
  const offX = (size.w - surface.width * fit) / 2;
  const offY = (size.h - surface.height * fit) / 2;

  const toSurface = useCallback(
    (clientX: number, clientY: number) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return null;
      return { x: (clientX - rect.left - offX) / fit, y: (clientY - rect.top - offY) / fit };
    },
    [fit, offX, offY],
  );

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selectedId ? nodes.current.get(selectedId) : undefined;
    const item = items.find((i) => i.uid === selectedId);
    const asset = item ? itemById.get(item.assetId) : undefined;
    tr.nodes(node ? [node] : []);
    tr.rotateEnabled(asset?.type !== 'charm');
    tr.getLayer()?.batchDraw();
  }, [selectedId, items]);

  useImperativeHandle(
    ref,
    () => ({
      toSurface,
      exportImage: async () => {
        const stage = stageRef.current;
        const tr = trRef.current;
        if (!stage) return null;
        const previous = tr?.nodes() ?? [];
        tr?.nodes([]);
        const pixelRatio = Math.min(4, 2 / fit);
        const blob = (await stage.toBlob({ x: offX, y: offY, width: surface.width * fit, height: surface.height * fit, pixelRatio })) as Blob | null;
        tr?.nodes(previous);
        return blob;
      },
    }),
    [fit, offX, offY, surface, toSurface],
  );

  const handleStagePointer = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage() || e.target.name() === 'surface') onSelect(null);
  };

  const register = useCallback((uid: string, node: Konva.Group | null) => {
    if (node) nodes.current.set(uid, node);
    else nodes.current.delete(uid);
  }, []);

  return (
    <div
      ref={wrapRef}
      className="board"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const assetId = e.dataTransfer.getData('text/unwind-asset');
        const p = toSurface(e.clientX, e.clientY);
        if (assetId && p) onDropAsset(assetId, p.x, p.y);
      }}
    >
      {size.w > 0 && (
        <Stage ref={stageRef} width={size.w} height={size.h} onMouseDown={handleStagePointer} onTouchStart={handleStagePointer}>
          <Layer>
            <Group x={offX} y={offY} scaleX={fit} scaleY={fit}>
              {surfaceImg && <KImage name="surface" image={surfaceImg} width={surface.width} height={surface.height} />}
              {items.map((item) => {
                const asset = itemById.get(item.assetId);
                if (!asset) return null;
                return (
                  <ItemNode
                    key={item.uid}
                    item={item}
                    asset={asset}
                    register={register}
                    onSelect={() => onSelect(item.uid)}
                    onChange={onChange}
                  />
                );
              })}
            </Group>
            <Transformer
              ref={trRef}
              keepRatio
              enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
              rotationSnaps={[0, 90, 180, 270]}
              rotationSnapTolerance={4}
              anchorSize={size.w < 520 ? 18 : 12}
              anchorCornerRadius={9}
              anchorFill="#ffc6d3"
              anchorStroke={INK}
              borderStroke={INK}
              borderDash={[6, 4]}
              rotateAnchorOffset={size.w < 520 ? 34 : 28}
              padding={6}
              boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 24 || Math.abs(newBox.height) < 24 ? oldBox : newBox)}
            />
          </Layer>
        </Stage>
      )}
    </div>
  );
});

interface ItemNodeProps {
  item: Placed;
  asset: ItemAsset;
  register: (uid: string, node: Konva.Group | null) => void;
  onSelect: () => void;
  onChange: (item: Placed) => void;
}

function ItemNode({ item, asset, register, onSelect, onChange }: ItemNodeProps) {
  const img = useRaster(assetUrl(asset.file), 3);
  const groupRef = useRef<Konva.Group>(null);
  const bodyRef = useRef<Konva.Image>(null);
  const swingRef = useRef<Konva.Group>(null);
  const physics = useRef({ theta: 0, omega: 0, lastX: item.x });
  const isCharm = asset.type === 'charm';
  const isMagnet = asset.type === 'magnet';

  useEffect(() => {
    register(item.uid, groupRef.current);
    return () => register(item.uid, null);
  }, [item.uid, register]);

  // Charms are a damped pendulum, nudged by drag velocity plus a gentle breeze.
  useEffect(() => {
    if (!isCharm || !swingRef.current) return;
    const swing = swingRef.current;
    const phase = Math.random() * 10;
    const anim = new Konva.Animation((frame) => {
      if (!frame) return;
      const dt = Math.min(frame.timeDiff / 1000, 0.05);
      const p = physics.current;
      const breeze = 2.2 * Math.sin(frame.time / 1300 + phase);
      const alpha = -38 * (p.theta - breeze) - 2.4 * p.omega;
      p.omega += alpha * dt;
      p.theta += p.omega * dt;
      swing.rotation(Math.max(-70, Math.min(70, p.theta)));
    }, swing.getLayer());
    anim.start();
    return () => {
      anim.stop();
    };
  }, [isCharm, img]);

  // Hard, offset "sticker book" shadows; they lengthen when an item is lifted.
  const shadow = { shadowBlur: 0, shadowOffsetX: 4, shadowOffsetY: 5, shadowOpacity: isMagnet ? 0.24 : 0.18 };
  const lifted = { shadowOffsetX: 9, shadowOffsetY: 13, shadowOpacity: 0.22 };

  const handleDragStart = () => {
    onSelect();
    const body = bodyRef.current;
    if (asset.type === 'sticker' && body) {
      play('peel');
      body.to({ scaleX: 1.07, scaleY: 1.07, skewX: 0.08, ...lifted, duration: 0.14 });
    } else if (isMagnet && body) {
      body.to({ scaleX: 1.05, scaleY: 1.05, ...lifted, duration: 0.12 });
    }
    physics.current.lastX = groupRef.current?.x() ?? item.x;
  };

  const handleDragMove = () => {
    if (!isCharm || !groupRef.current) return;
    const x = groupRef.current.x();
    physics.current.omega -= (x - physics.current.lastX) * 3.2;
    physics.current.lastX = x;
  };

  const handleDragEnd = () => {
    const node = groupRef.current;
    const body = bodyRef.current;
    if (!node) return;
    let { x, y } = { x: node.x(), y: node.y() };
    if (asset.type === 'sticker') {
      play('stick');
      body?.to({ scaleX: 1, scaleY: 1, skewX: 0, ...shadow, duration: 0.28, easing: Konva.Easings.BackEaseOut });
    } else if (isMagnet) {
      x = Math.round(x / MAGNET_GRID) * MAGNET_GRID;
      y = Math.round(y / MAGNET_GRID) * MAGNET_GRID;
      node.to({ x, y, duration: 0.09, easing: Konva.Easings.EaseIn, onFinish: () => play('click') });
      body?.to({ scaleX: 1, scaleY: 1, ...shadow, duration: 0.09 });
    } else {
      if (Math.abs(physics.current.omega) > 60) play('chime');
    }
    onChange({ ...item, x, y });
  };

  const handleTransformEnd = () => {
    const node = groupRef.current;
    if (!node) return;
    onChange({ ...item, x: node.x(), y: node.y(), rotation: isCharm ? 0 : node.rotation(), scale: Math.abs(node.scaleX()) });
  };

  return (
    <Group
      ref={groupRef}
      x={item.x}
      y={item.y}
      rotation={item.rotation}
      scaleX={item.scale}
      scaleY={item.scale}
      draggable
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onMouseEnter={(e) => {
        const c = e.target.getStage()?.container();
        if (c) c.style.cursor = 'grab';
      }}
      onMouseLeave={(e) => {
        const c = e.target.getStage()?.container();
        if (c) c.style.cursor = '';
      }}
    >
      {isCharm ? (
        <>
          <Group ref={swingRef}>
            <Line points={[0, 0, 0, CHARM_DROP]} stroke={INK} strokeWidth={3} lineCap="round" />
            {img && (
              <KImage
                ref={bodyRef}
                image={img}
                x={-asset.width / 2}
                y={CHARM_DROP - 4}
                width={asset.width}
                height={asset.height}
                shadowColor={INK}
                {...shadow}
              />
            )}
          </Group>
          <Circle radius={10} fill="#ff8fa6" stroke={INK} strokeWidth={3} shadowColor={INK} shadowBlur={0} shadowOffsetX={2} shadowOffsetY={3} shadowOpacity={0.25} />
          <Circle x={-3} y={-3} radius={2.8} fill="#fff" opacity={0.9} listening={false} />
        </>
      ) : (
        img && (
          <KImage
            ref={bodyRef}
            image={img}
            width={asset.width}
            height={asset.height}
            offsetX={asset.width / 2}
            offsetY={asset.height / 2}
            shadowColor={INK}
            {...shadow}
          />
        )
      )}
    </Group>
  );
}
