import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { generateQrDataUrl, downloadQrPng, downloadQrSvg, getDataUrlSize, defaultOptions } from './lib/qr';
import type { QrOptions } from './lib/qr';

const presets = [
  { name: 'URL', icon: '🔗', example: 'https://github.com/watermelontip' },
  { name: 'Text', icon: '📝', example: 'Hello World! 你好世界！' },
  { name: 'Email', icon: '📧', example: 'mailto:renwu2005@foxmail.com' },
  { name: 'Phone', icon: '📞', example: 'tel:+8613800138000' },
  { name: 'WiFi', icon: '📶', example: 'WIFI:T:WPA;S:MyNetwork;P:password123;;' },
  { name: 'vCard', icon: '👤', example: 'BEGIN:VCARD\nVERSION:3.0\nFN:Ren Echo\nORG:河南工业大学\nEMAIL:renwu2005@foxmail.com\nEND:VCARD' },
];

function App() {
  const [options, setOptions] = useState<QrOptions>(defaultOptions);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setGenerating(true);
    setError('');
    generateQrDataUrl(options)
      .then(url => { if (!cancelled) { setQrDataUrl(url); setError(''); } })
      .catch(err => { if (!cancelled) { setError(err.message || 'Generation failed'); setQrDataUrl(''); } })
      .finally(() => { if (!cancelled) setGenerating(false); });
    return () => { cancelled = true; };
  }, [options]);

  const update = useCallback((patch: Partial<QrOptions>) => {
    setOptions(prev => ({ ...prev, ...patch }));
  }, []);

  const handleDownloadPng = useCallback(() => {
    downloadQrPng(options, 'qrcode-' + Date.now() + '.png');
  }, [options]);

  const handleDownloadSvg = useCallback(() => {
    downloadQrSvg(options, 'qrcode-' + Date.now() + '.svg');
  }, [options]);

  const handleCopyText = useCallback(async () => {
    try { await navigator.clipboard.writeText(options.text); } catch {}
  }, [options.text]);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">QR Code Generator</h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">从文本或 URL 生成二维码，支持自定义大小、颜色、纠错级别</p>
        </div>

        {/* Presets */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-3">Quick Presets</h3>
          <div className="flex flex-wrap gap-2">
            {presets.map(p => (
              <button key={p.name} onClick={() => update({ text: p.example })}
                className="flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg bg-dark-50 dark:bg-dark-800 border border-dark-200 dark:border-dark-700 hover:border-primary-500 hover:text-primary-500 transition-all">
                <span>{p.icon}</span>{p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Controls */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-dark-500 mb-1 block">Text / URL</label>
                <textarea value={options.text} onChange={(e) => update({ text: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none resize-y font-mono text-sm text-dark-800 dark:text-dark-200 transition-all"
                  spellCheck={false} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-dark-500 mb-1 block">Size: {options.size}px</label>
                  <input type="range" min={100} max={1000} step={50} value={options.size}
                    onChange={(e) => update({ size: parseInt(e.target.value) })}
                    className="w-full accent-primary-500" />
                </div>
                <div>
                  <label className="text-xs text-dark-500 mb-1 block">Margin: {options.margin}</label>
                  <input type="range" min={0} max={10} step={1} value={options.margin}
                    onChange={(e) => update({ margin: parseInt(e.target.value) })}
                    className="w-full accent-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-dark-500 mb-1 block">Foreground Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={options.darkColor} onChange={(e) => update({ darkColor: e.target.value })} />
                    <input type="text" value={options.darkColor} onChange={(e) => update({ darkColor: e.target.value })}
                      className="flex-1 px-2 py-1.5 rounded bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 text-xs font-mono text-dark-800 dark:text-dark-200 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-dark-500 mb-1 block">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={options.lightColor} onChange={(e) => update({ lightColor: e.target.value })} />
                    <input type="text" value={options.lightColor} onChange={(e) => update({ lightColor: e.target.value })}
                      className="flex-1 px-2 py-1.5 rounded bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 text-xs font-mono text-dark-800 dark:text-dark-200 outline-none" />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-dark-500 mb-1 block">Error Correction</label>
                <div className="flex rounded-lg overflow-hidden border border-dark-200 dark:border-dark-700">
                  {(['L', 'M', 'Q', 'H'] as const).map(level => (
                    <button key={level} onClick={() => update({ errorCorrectionLevel: level })}
                      className={'flex-1 px-3 py-2 text-xs transition-all ' + (options.errorCorrectionLevel === level ? 'bg-primary-500 text-white' : 'bg-dark-50 dark:bg-dark-900 text-dark-600 dark:text-dark-300')}>
                      {level} {level === 'L' ? '(7%)' : level === 'M' ? '(15%)' : level === 'Q' ? '(25%)' : '(30%)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Preview & Download */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">Preview</h3>
            <div className="flex flex-col items-center">
              {generating ? (
                <div className="w-64 h-64 rounded-xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : error ? (
                <div className="w-64 h-64 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center justify-center p-4">
                  <p className="text-xs text-red-500 text-center">{error}</p>
                </div>
              ) : qrDataUrl ? (
                <div className="rounded-xl border border-dark-200 dark:border-dark-700 p-4 bg-white dark:bg-dark-950">
                  <img src={qrDataUrl} alt="QR Code" className="max-w-full h-auto" style={{ maxWidth: Math.min(options.size, 400) + 'px' }} />
                </div>
              ) : null}

              {qrDataUrl && !error && (
                <div className="mt-4 text-center">
                  <p className="text-xs text-dark-400 mb-3">{options.size}x{options.size}px · {getDataUrlSize(qrDataUrl)}</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button onClick={handleDownloadPng} className="px-4 py-2 text-sm rounded-lg bg-primary-500 hover:bg-primary-600 text-white transition-colors">Download PNG</button>
                    <button onClick={handleDownloadSvg} className="px-4 py-2 text-sm rounded-lg bg-accent-500 hover:bg-accent-600 text-white transition-colors">Download SVG</button>
                    <button onClick={handleCopyText} className="px-4 py-2 text-sm rounded-lg bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 transition-colors">Copy Text</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            QrCodeGen — QR Code Generator ·{' '}
            <a href="https://github.com/watermelontip/qr-code-gen" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;