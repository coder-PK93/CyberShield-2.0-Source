import React, { useRef, useState } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { AlertTriangle, FileImage, Loader2, QrCode, Upload } from 'lucide-react';
import { analyzeQrPayload } from '@/src/engine/riskAssessmentEngine';
import { AnalysisReport, AppPage } from '@/src/types/security';
import { RiskResultCard } from '@/src/components/RiskResultCard';
import { RiskMeterGauge } from '@/src/components/RiskVisuals';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface QrScannerViewProps {
  onReportGenerated: (report: AnalysisReport) => void;
  onNavigate: (page: AppPage) => void;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/bmp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_DIMENSION = 4096;
const MAX_IMAGE_PIXELS = 4096 * 4096;

async function hasValidImageMagicBytes(file: File): Promise<boolean> {
  try {
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (header.length < 4) return false;
    // PNG: 89 50 4E 47
    if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47) {
      return true;
    }
    // JPEG: FF D8 FF
    if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
      return true;
    }
    // GIF87a / GIF89a: 47 49 46 38
    if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x38) {
      return true;
    }
    // BMP: 42 4D
    if (header[0] === 0x42 && header[1] === 0x4d) {
      return true;
    }
    // WEBP: RIFF....WEBP
    if (
      header.length >= 12 &&
      header[0] === 0x52 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x46 &&
      header[8] === 0x57 &&
      header[9] === 0x45 &&
      header[10] === 0x42 &&
      header[11] === 0x50
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const SAMPLE_QR_PAYLOADS = [
  {
    key: 'upiRefund' as const,
    fileName: 'sample_upi_refund_scam.png',
    payload: 'upi://pay?pa=refund-helpdesk@okaxis&pn=MarketplaceRefund&am=4500&cu=INR',
  },
  {
    key: 'phishingShort' as const,
    fileName: 'sample_quishing_shortlink.png',
    payload: 'http://bit.ly/sbi-kyc-verify-now',
  },
  {
    key: 'officialPortal' as const,
    fileName: 'sample_official_cybercrime.png',
    payload: 'https://cybercrime.gov.in/',
  },
];

export function QrScannerView({ onReportGenerated, onNavigate }: QrScannerViewProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [result, setResult] = useState<AnalysisReport | null>(null);

  const decodeDataUrlLocally = (dataUrl: string, fileName: string, sizeBytes: number) => {
    setIsDecoding(true);
    setError(null);
    setResult(null);

    const img = new Image();
    img.onload = () => {
      try {
        if (
          img.naturalWidth <= 0 ||
          img.naturalHeight <= 0 ||
          img.naturalWidth > MAX_IMAGE_DIMENSION ||
          img.naturalHeight > MAX_IMAGE_DIMENSION ||
          img.naturalWidth * img.naturalHeight > MAX_IMAGE_PIXELS
        ) {
          setError(
            formatTemplate(t.qrScanner.errorDimensions, { max: MAX_IMAGE_DIMENSION })
          );
          setIsDecoding(false);
          return;
        }

        const canvas = document.createElement('canvas');
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.floor(img.width * scale));
        canvas.height = Math.max(1, Math.floor(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError(t.qrScanner.errorCanvas);
          setIsDecoding(false);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (!decoded || !decoded.data) {
          setError(t.qrScanner.errorNotDetected);
          setIsDecoding(false);
          return;
        }

        const report = analyzeQrPayload({
          decodedText: decoded.data,
          fileName,
          fileSizeBytes: sizeBytes,
        });
        setResult(report);
        onReportGenerated(report);
      } catch {
        setError(t.qrScanner.errorDecode);
      } finally {
        setIsDecoding(false);
      }
    };
    img.onerror = () => {
      setError(t.qrScanner.errorReadImage);
      setIsDecoding(false);
    };
    img.src = dataUrl;
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setError(t.qrScanner.errorFormat);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(t.qrScanner.errorSize);
      return;
    }

    const validSignature = await hasValidImageMagicBytes(file);
    if (!validSignature) {
      setError(t.qrScanner.errorSignature);
      return;
    }

    setFileInfo({ name: file.name, size: file.size });
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewDataUrl(dataUrl);
      decodeDataUrlLocally(dataUrl, file.name, file.size);
    };
    reader.onerror = () => {
      setError(t.qrScanner.errorDisk);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSampleQr = async (sample: (typeof SAMPLE_QR_PAYLOADS)[number]) => {
    try {
      setError(null);
      setIsDecoding(true);
      const qrDataUrl = await QRCode.toDataURL(sample.payload, {
        width: 320,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      setPreviewDataUrl(qrDataUrl);
      setFileInfo({ name: sample.fileName, size: qrDataUrl.length });
      decodeDataUrlLocally(qrDataUrl, sample.fileName, qrDataUrl.length);
    } catch {
      setError(t.qrScanner.errorSampleGen);
      setIsDecoding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
          <QrCode className="h-4 w-4" />
          <span>{t.qrScanner.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.qrScanner.title}</h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {t.qrScanner.subtitle}
        </p>
      </div>

      <div className="cyber-panel rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <label
              htmlFor="qr-upload"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#070b17] p-8 text-center hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              <Upload className="h-8 w-8 text-cyan-400 mb-3" />
              <p className="text-sm font-semibold text-slate-100">
                {t.qrScanner.dropTitle}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t.qrScanner.dropSub}
              </p>
              <input
                ref={fileInputRef}
                id="qr-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="sr-only"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 mr-1">{t.qrScanner.samplesLabel}</span>
              {SAMPLE_QR_PAYLOADS.map((sample) => (
                <button
                  key={sample.key}
                  type="button"
                  onClick={() => handleGenerateSampleQr(sample)}
                  className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  {t.qrScanner.samples[sample.key]}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#070b17] p-4 min-h-[210px]">
            {previewDataUrl ? (
              <div className="space-y-2 text-center">
                <img
                  src={previewDataUrl}
                  alt={t.qrScanner.previewAlt}
                  referrerPolicy="no-referrer"
                  className="h-36 w-36 mx-auto rounded-lg bg-white p-2 object-contain"
                />
                {fileInfo && (
                  <p className="font-mono text-[11px] text-slate-400 truncate max-w-[200px]">
                    {fileInfo.name}
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center space-y-2 text-slate-500">
                <FileImage className="h-10 w-10 mx-auto" />
                <p className="text-xs">{t.qrScanner.previewPlaceholder}</p>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 flex items-start gap-3 text-sm text-rose-200">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {isDecoding && (
        <div className="cyber-panel rounded-xl p-8 text-center space-y-3">
          <Loader2 className="h-7 w-7 animate-spin text-cyan-400 mx-auto" />
          <p className="text-sm font-medium text-slate-200">{t.qrScanner.decoding}</p>
        </div>
      )}

      {!isDecoding && !result && error && (
        <div className="cyber-panel rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 rounded-xl bg-[#070b17] border border-slate-800 p-4">
            <RiskMeterGauge score={null} riskLevel="UNDETERMINED" />
          </div>
          <div className="md:col-span-7 space-y-2">
            <h3 className="text-lg font-semibold text-slate-100">{t.risk.unableToDetermine}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {!isDecoding && result && (
        <RiskResultCard
          report={result}
          onReset={() => {
            setResult(null);
            setPreviewDataUrl(null);
            setFileInfo(null);
            setError(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}
          onNavigateReporting={() => onNavigate('reporting')}
        />
      )}
    </div>
  );
}
