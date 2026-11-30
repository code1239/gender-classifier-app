import { useTranslation } from 'react-i18next';
import { AnalyzePage } from './features/analyze/AnalyzePage';

export default function App() {
  const { i18n, t } = useTranslation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="font-semibold">{t('app.name')}</span>
          <select
            aria-label={t('nav.language')}
            className="h-8 rounded-md border bg-background px-2 text-sm"
            value={(i18n.resolvedLanguage ?? 'tr').slice(0, 2)}
            onChange={(e) => void i18n.changeLanguage(e.target.value)}
          >
            <option value="tr">TR</option>
            <option value="en">EN</option>
          </select>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <AnalyzePage />
      </main>
    </div>
  );
}
