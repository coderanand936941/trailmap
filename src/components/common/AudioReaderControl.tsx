import { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';

export function AudioReaderControl({
  textEn,
  textHi,
}: {
  textEn: string;
  textHi: string;
}) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [speakingLang, setSpeakingLang] = useState<'en' | 'hi' | null>(null);

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported, textEn]);

  if (!supported) return null;

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeakingLang(null);
  };

  const speak = (lang: 'en' | 'hi') => {
    if (speakingLang === lang) {
      stop();
      return;
    }
    window.speechSynthesis.cancel();
    const raw = (lang === 'hi' ? textHi : textEn).replace(/[*`#>-]/g, ' ').slice(0, 1800);
    const utt = new SpeechSynthesisUtterance(raw);
    utt.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    utt.rate = 0.98;
    utt.onend = () => setSpeakingLang(null);
    utt.onerror = () => setSpeakingLang(null);
    setSpeakingLang(lang);
    window.speechSynthesis.speak(utt);
  };

  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800 p-1 text-[11px] font-bold">
      <button
        type="button"
        onClick={() => speak('en')}
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition ${
          speakingLang === 'en'
            ? 'bg-blue-600 text-white'
            : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
        }`}
        title="Listen in English"
      >
        {speakingLang === 'en' ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
        Listen EN
      </button>
      <button
        type="button"
        onClick={() => speak('hi')}
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition ${
          speakingLang === 'hi'
            ? 'bg-amber-500 text-slate-950'
            : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
        }`}
        title="हिंदी में सुनें"
      >
        {speakingLang === 'hi' ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
        सुनें (हिंदी)
      </button>
    </div>
  );
}
