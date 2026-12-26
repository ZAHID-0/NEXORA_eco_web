import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ImagePlus, Link2, Loader2, Sparkles, X } from 'lucide-react';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { useImageSearch } from '../../../contexts/manal/imageSearchContext';
import { searchProductsByImage } from '../../../services/manal/imageSearch';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function ImageSearchModal() {
  const { isModalOpen, closeModal, setResult } = useImageSearch();
  const { products } = useDemoData();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [queryText, setQueryText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isModalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isLoading) {
        closeModal();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, isLoading, closeModal]);

  if (!isModalOpen) return null;

  function resetSelection() {
    setSelectedFile(null);
    setPreviewDataUrl(null);
    setImageUrl('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function applyFile(file: File | undefined) {
    if (!file) return;
    setError(null);

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError('Please choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image must be 5MB or smaller.');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    applyFile(droppedFile);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (mode === 'upload' && !selectedFile) {
      setError('Please select or drop an image first.');
      return;
    }
    if (mode === 'url' && !imageUrl.trim()) {
      setError('Please paste an image URL first.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await searchProductsByImage({
        file: mode === 'upload' ? selectedFile : null,
        imageUrl: mode === 'url' ? imageUrl.trim() : undefined,
        queryText: queryText.trim() || undefined,
        catalog: products,
      });

      const localPreview = mode === 'upload' ? previewDataUrl : imageUrl.trim();

      setResult({
        previewUrl: localPreview || response.image_url,
        aiAnalysis: response.ai_analysis,
        products: response.products,
        resultsCount: response.results_count,
        searchedAt: new Date().toISOString(),
      });

      closeModal();
      navigate('/shop?mode=ai-image');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while searching with AI.');
    } finally {
      setIsLoading(false);
    }
  }

  const activePreview = mode === 'upload' ? previewDataUrl : imageUrl.trim() || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-image-search-title"
      onClick={() => {
        if (!isLoading) closeModal();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
              <Camera size={20} />
            </div>
            <div>
              <h2 id="ai-image-search-title" className="text-base font-bold text-gray-900">
                Search by Image with AI
              </h2>
              <p className="text-xs font-medium text-gray-500">
                Upload a photo or paste a URL to find matching products on Nexora.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            disabled={isLoading}
            aria-label="Close image search dialog"
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode switch */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setError(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'upload'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <ImagePlus size={14} /> Upload image
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('url');
              setError(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'url'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <Link2 size={14} /> Paste image URL
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {mode === 'upload' ? (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
                isDragging
                  ? 'border-primary bg-primary-light/50'
                  : 'border-gray-200 bg-gray-50 hover:border-primary/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                aria-label="Choose an image to search"
                onChange={(event) => applyFile(event.target.files?.[0])}
                className="hidden"
              />

              {activePreview ? (
                <div className="relative flex flex-col items-center gap-2">
                  <img
                    src={activePreview}
                    alt="Selected search preview"
                    className="max-h-40 rounded-lg object-contain shadow-xs"
                  />
                  <p className="text-xs font-medium text-gray-600">
                    {selectedFile?.name}
                  </p>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      resetSelection();
                    }}
                    className="cursor-pointer rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-600 shadow-xs hover:bg-rose-50"
                  >
                    Remove image
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-xs">
                    <ImagePlus size={20} />
                  </div>
                  <p className="text-sm font-semibold text-gray-800">
                    Drop an image here or click to browse
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    JPEG, PNG, WebP, or GIF up to 5MB
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Image URL
                </span>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    setError(null);
                  }}
                  placeholder="https://example.com/product-photo.jpg"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:bg-white"
                />
              </label>

              {activePreview && (
                <div className="flex justify-center rounded-xl border border-gray-100 bg-gray-50 p-3">
                  <img
                    src={activePreview}
                    alt="Image URL preview"
                    className="max-h-36 rounded-lg object-contain"
                    onError={() => setError('Could not preview that URL. Make sure it points directly to an image.')}
                  />
                </div>
              )}
            </div>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-gray-700">
              Optional hint <span className="font-normal text-gray-400">(e.g. color, style, or product type)</span>
            </span>
            <input
              type="text"
              value={queryText}
              onChange={(event) => setQueryText(event.target.value)}
              maxLength={255}
              placeholder="e.g. minimalist leather sneaker"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:bg-white"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={closeModal}
              disabled={isLoading}
              className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Find matching products
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ImageSearchModal;
