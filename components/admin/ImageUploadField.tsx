'use client';

import { useRef, useState } from 'react';
import { type AspectPreset, ImageEditorModal } from './ImageEditorModal';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  defaultUrl?: string;
  placeholder?: string;
  helperText?: string;
  maxWidth?: number;
  previewShape?: 'square' | 'wide';
  preferPng?: boolean;
  defaultAspect?: AspectPreset;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  defaultUrl,
  placeholder = 'Cole uma URL ou envie um arquivo do computador...',
  helperText,
  maxWidth = 900,
  previewShape = 'square',
  preferPng = false,
  defaultAspect,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editorSource, setEditorSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolvedAspect: AspectPreset =
    defaultAspect ?? (previewShape === 'wide' ? '16:9' : '1:1');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('Selecione um arquivo de imagem válido (PNG, JPG, WebP ou SVG).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Arquivo muito grande (máximo 10 MB).');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError('Falha ao ler o arquivo.');
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        // SVGs vetoriais vão direto sem rasterizar, mas o usuário ainda pode clicar em Editar se quiser rasterizar/cortar
        onChange(dataUrl);
      } else {
        setEditorSource(dataUrl);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const isDataUrl = value.startsWith('data:image/');

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className={`img-uploader ${previewShape === 'wide' ? 'is-wide' : ''}`}>
        <div className="img-uploader-preview">
          {value ? (
            <img src={value} alt={label} />
          ) : (
            <span className="img-uploader-placeholder">
              <i className="ri-image-add-line" />
              Sem imagem
            </span>
          )}
        </div>

        <div className="img-uploader-controls">
          <input
            type="text"
            value={isDataUrl ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isDataUrl ? 'Imagem editada/enviada do PC (cole uma URL para substituir)' : placeholder
            }
          />

          <div className="img-uploader-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              hidden
            />
            <button
              type="button"
              className="admin-btn-secondary small"
              onClick={() => fileInputRef.current?.click()}
            >
              <i className="ri-upload-2-line" />
              <span>Enviar do PC</span>
            </button>

            {value && (
              <button
                type="button"
                className="admin-btn-secondary small"
                onClick={() => setEditorSource(value)}
                title="Cortar, dar zoom, girar e ajustar imagem"
              >
                <i className="ri-crop-line" />
                <span>Editar / Cortar</span>
              </button>
            )}

            {defaultUrl && value !== defaultUrl && (
              <button
                type="button"
                className="admin-btn-ghost small"
                onClick={() => onChange(defaultUrl)}
              >
                Restaurar padrão
              </button>
            )}

            {value && (
              <button
                type="button"
                className="admin-btn-danger small"
                onClick={() => onChange('')}
                title="Remover imagem"
              >
                <i className="ri-delete-bin-line" />
              </button>
            )}
          </div>

          {helperText && <small>{helperText}</small>}
          {error && <small className="img-uploader-error">{error}</small>}
        </div>
      </div>

      {editorSource && (
        <ImageEditorModal
          sourceUrl={editorSource}
          initialAspect={resolvedAspect}
          defaultOutputWidth={maxWidth}
          preferPng={preferPng}
          onCancel={() => setEditorSource(null)}
          onApply={(editedDataUrl) => {
            onChange(editedDataUrl);
            setEditorSource(null);
          }}
        />
      )}
    </div>
  );
}
