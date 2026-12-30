'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type AspectPreset = '1:1' | '4:5' | '16:9' | '3:2' | 'original';

interface ImageEditorModalProps {
  sourceUrl: string;
  initialAspect?: AspectPreset;
  defaultOutputWidth?: number;
  preferPng?: boolean;
  onCancel: () => void;
  onApply: (dataUrl: string) => void;
}

const ASPECT_OPTIONS: Array<{ id: AspectPreset; label: string; ratio: number | null }> = [
  { id: '1:1', label: '1:1 (Quadrado)', ratio: 1 },
  { id: '4:5', label: '4:5 (Retrato)', ratio: 4 / 5 },
  { id: '16:9', label: '16:9 (Widescreen)', ratio: 16 / 9 },
  { id: '3:2', label: '3:2 (Clássico)', ratio: 3 / 2 },
  { id: 'original', label: 'Original', ratio: null },
];

const WIDTH_OPTIONS = [256, 512, 800, 1200, 1600];

export function ImageEditorModal({
  sourceUrl,
  initialAspect = '1:1',
  defaultOutputWidth = 900,
  preferPng = false,
  onCancel,
  onApply,
}: ImageEditorModalProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number }>({ w: 800, h: 800 });
  const [loadError, setLoadError] = useState<string | null>(null);

  const [aspect, setAspect] = useState<AspectPreset>(initialAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [flipX, setFlipX] = useState<boolean>(false);
  const [flipY, setFlipY] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [bgFill, setBgFill] = useState<'transparent' | '#ffffff' | '#0a0c10'>(
    preferPng ? 'transparent' : '#0a0c10'
  );
  const [format, setFormat] = useState<'image/webp' | 'image/png'>(
    preferPng ? 'image/png' : 'image/webp'
  );
  const [outputWidth, setOutputWidth] = useState<number>(() => {
    const closest = WIDTH_OPTIONS.reduce((prev, curr) =>
      Math.abs(curr - defaultOutputWidth) < Math.abs(prev - defaultOutputWidth) ? curr : prev
    );
    return closest;
  });
  const [exporting, setExporting] = useState(false);

  // Carrega a imagem no elemento HTMLImageElement
  useEffect(() => {
    setImgLoaded(false);
    setLoadError(null);
    const img = new Image();
    if (!sourceUrl.startsWith('data:') && !sourceUrl.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      imageRef.current = img;
      setImgNatural({ w: img.naturalWidth || 800, h: img.naturalHeight || 800 });
      setImgLoaded(true);
    };
    img.onerror = () => {
      setLoadError(
        'Não foi possível abrir esta imagem externa para edição (bloqueio CORS). Envie o arquivo do seu computador para editar livremente.'
      );
    };
    img.src = sourceUrl;
  }, [sourceUrl]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const activeRatio = useMemo(() => {
    const found = ASPECT_OPTIONS.find((opt) => opt.id === aspect);
    if (found?.ratio) return found.ratio;
    return imgNatural.w / Math.max(1, imgNatural.h);
  }, [aspect, imgNatural]);

  // Dimensões do canvas de preview (máximo 460px largura ou 360px altura)
  const previewDims = useMemo(() => {
    const maxW = 460;
    const maxH = 360;
    let w = maxW;
    let h = Math.round(w / activeRatio);
    if (h > maxH) {
      h = maxH;
      w = Math.round(h * activeRatio);
    }
    return { w: Math.max(160, w), h: Math.max(160, h) };
  }, [activeRatio]);

  const outputDims = useMemo(() => {
    const w = outputWidth;
    const h = Math.max(1, Math.round(w / activeRatio));
    return { w, h };
  }, [outputWidth, activeRatio]);

  const renderToCanvas = useCallback(
    (canvas: HTMLCanvasElement, targetW: number, targetH: number, showGrid: boolean) => {
      const img = imageRef.current;
      if (!img) return;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, targetW, targetH);

      if (bgFill !== 'transparent') {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // Escala base "cover" para encaixar a imagem confortavelmente no quadro
      const scaleCover = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight);
      const drawW = img.naturalWidth * scaleCover * zoom;
      const drawH = img.naturalHeight * scaleCover * zoom;

      // offsetX e offsetY são normalizados relativos ao tamanho do quadro (-1..1)
      const shiftX = offsetX * targetW;
      const shiftY = offsetY * targetH;

      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.translate(targetW / 2 + shiftX, targetH / 2 + shiftY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      if (showGrid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 2; i++) {
          const x = (targetW / 3) * i;
          const y = (targetH / 3) * i;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, targetH);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(targetW, y);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    [bgFill, brightness, contrast, flipX, flipY, offsetX, offsetY, rotation, saturation, zoom]
  );

  useEffect(() => {
    if (!imgLoaded || !previewCanvasRef.current) return;
    renderToCanvas(previewCanvasRef.current, previewDims.w, previewDims.h, true);
  }, [imgLoaded, previewDims, renderToCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = (e.clientX - dragRef.current.startX) / previewDims.w;
    const dy = (e.clientY - dragRef.current.startY) / previewDims.h;
    setOffsetX(Math.max(-1.5, Math.min(1.5, dragRef.current.origX + dx)));
    setOffsetY(Math.max(-1.5, Math.min(1.5, dragRef.current.origY + dy)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((prev) => Number(Math.max(0.4, Math.min(3, prev + delta)).toFixed(2)));
  };

  const handleReset = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  };

  const handleApply = () => {
    if (!imgLoaded || !imageRef.current) return;
    setExporting(true);
    try {
      const outCanvas = document.createElement('canvas');
      renderToCanvas(outCanvas, outputDims.w, outputDims.h, false);
      const mime = bgFill === 'transparent' ? 'image/png' : format;
      const quality = mime === 'image/png' ? undefined : 0.88;
      const dataUrl = outCanvas.toDataURL(mime, quality);
      onApply(dataUrl);
    } catch {
      setLoadError(
        'Não foi possível exportar esta imagem externa devido a restrição CORS. Envie o arquivo do seu PC para editar.'
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="admin-modal-backdrop"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label="Editor de imagem"
    >
      <div className="img-editor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div>
            <h2>Editor de Imagem</h2>
            <p>
              Arraste a imagem para enquadrar, use o zoom para aumentar/diminuir, corte na proporção
              ideal e ajuste brilho/rotação.
            </p>
          </div>
          <button type="button" className="admin-icon-btn" onClick={onCancel} aria-label="Fechar">
            <i className="ri-close-line" />
          </button>
        </div>

        {loadError ? (
          <div className="admin-alert is-error">
            <i className="ri-error-warning-line" />
            <span>{loadError}</span>
          </div>
        ) : (
          <div className="img-editor-layout">
            <div className="img-editor-stage-col">
              <div className="img-editor-stage">
                {!imgLoaded ? (
                  <div className="img-editor-loading">
                    <i className="ri-loader-4-line spin" />
                    <span>Carregando imagem...</span>
                  </div>
                ) : (
                  <canvas
                    ref={previewCanvasRef}
                    className="img-editor-canvas"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onWheel={handleWheel}
                    title="Arraste para mover • Scroll para dar zoom"
                  />
                )}
              </div>

              <div className="img-editor-stage-meta">
                <span>
                  <i className="ri-drag-move-2-line" /> Arraste para posicionar • Scroll para zoom
                </span>
                <strong>
                  Saída: {outputDims.w} × {outputDims.h} px
                </strong>
              </div>

              <div className="img-editor-quick-bar">
                <button
                  type="button"
                  className="admin-btn-secondary small"
                  onClick={() => setRotation((r) => (r - 90) % 360)}
                  title="Girar 90° à esquerda"
                >
                  <i className="ri-anticlockwise-line" /> -90°
                </button>
                <button
                  type="button"
                  className="admin-btn-secondary small"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  title="Girar 90° à direita"
                >
                  <i className="ri-clockwise-line" /> +90°
                </button>
                <button
                  type="button"
                  className={`admin-btn-secondary small ${flipX ? 'is-toggled' : ''}`}
                  onClick={() => setFlipX((v) => !v)}
                  title="Espelhar horizontalmente"
                >
                  <i className="ri-flip-horizontal-line" /> Espelhar H
                </button>
                <button
                  type="button"
                  className={`admin-btn-secondary small ${flipY ? 'is-toggled' : ''}`}
                  onClick={() => setFlipY((v) => !v)}
                  title="Espelhar verticalmente"
                >
                  <i className="ri-flip-vertical-line" /> Espelhar V
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost small"
                  onClick={handleReset}
                  title="Resetar ajustes"
                >
                  <i className="ri-refresh-line" /> Resetar
                </button>
              </div>
            </div>

            <div className="img-editor-controls-col">
              <div className="img-editor-group">
                <label>Proporção de Corte</label>
                <div className="img-editor-chips">
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={aspect === opt.id ? 'active' : ''}
                      onClick={() => setAspect(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="img-editor-group">
                <div className="img-editor-slider-head">
                  <label>Zoom / Tamanho da Imagem</label>
                  <span>{Math.round(zoom * 100)}%</span>
                </div>
                <div className="img-editor-zoom-row">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
                    aria-label="Diminuir zoom"
                  >
                    <i className="ri-subtract-line" />
                  </button>
                  <input
                    type="range"
                    min={0.4}
                    max={3}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                    aria-label="Aumentar zoom"
                  >
                    <i className="ri-add-line" />
                  </button>
                </div>
              </div>

              <div className="img-editor-group">
                <div className="img-editor-slider-head">
                  <label>Rotação Fina</label>
                  <span>{rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                />
              </div>

              <div className="img-editor-sliders-3">
                <div className="img-editor-group">
                  <div className="img-editor-slider-head">
                    <label>Brilho</label>
                    <span>{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    step={1}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                  />
                </div>

                <div className="img-editor-group">
                  <div className="img-editor-slider-head">
                    <label>Contraste</label>
                    <span>{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    step={1}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                  />
                </div>

                <div className="img-editor-group">
                  <div className="img-editor-slider-head">
                    <label>Saturação</label>
                    <span>{saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={1}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="admin-form-grid">
                <div className="img-editor-group">
                  <label>Resolução de Saída</label>
                  <select
                    className="cms-select"
                    value={outputWidth}
                    onChange={(e) => setOutputWidth(Number(e.target.value))}
                  >
                    {WIDTH_OPTIONS.map((w) => (
                      <option key={w} value={w}>
                        {w}px de largura
                      </option>
                    ))}
                  </select>
                </div>

                <div className="img-editor-group">
                  <label>Fundo / Formato</label>
                  <select
                    className="cms-select"
                    value={bgFill}
                    onChange={(e) => {
                      const val = e.target.value as 'transparent' | '#ffffff' | '#0a0c10';
                      setBgFill(val);
                      if (val === 'transparent') setFormat('image/png');
                    }}
                  >
                    <option value="transparent">Transparente (PNG)</option>
                    <option value="#ffffff">Fundo Branco</option>
                    <option value="#0a0c10">Fundo Escuro</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="admin-modal-footer">
          <button type="button" className="admin-btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            disabled={!imgLoaded || Boolean(loadError) || exporting}
            onClick={handleApply}
          >
            <i className={exporting ? 'ri-loader-4-line spin' : 'ri-crop-line'} />
            <span>{exporting ? 'Processando...' : 'Aplicar Edição'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
