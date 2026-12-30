'use client';

import { useRef, useState } from 'react';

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
}

async function compressImageFile(
  file: File,
  maxWidth: number,
  preferPng: boolean
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      // SVGs não precisam de canvas
      if (file.type === 'image/svg+xml') {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const mimeType =
          preferPng || file.type === 'image/png' ? 'image/png' : 'image/webp';
        const quality = mimeType === 'image/png' ? undefined : 0.84;
        const output = canvas.toDataURL(mimeType, quality);
        resolve(output);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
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
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('Selecione um arquivo de imagem válido (PNG, JPG, WebP ou SVG).');
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      setError('Arquivo muito grande (máximo 6 MB).');
      return;
    }

    setProcessing(true);
    try {
      const optimized = await compressImageFile(file, maxWidth, preferPng);
      onChange(optimized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar imagem.');
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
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
              isDataUrl ? 'Imagem enviada do computador (cole uma URL para substituir)' : placeholder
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
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
            >
              <i className={processing ? 'ri-loader-4-line spin' : 'ri-upload-2-line'} />
              <span>{processing ? 'Otimizando...' : 'Enviar do PC'}</span>
            </button>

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
    </div>
  );
}
