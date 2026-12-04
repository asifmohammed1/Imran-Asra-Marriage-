import { EmeraldNoirInvitation } from './components/EmeraldNoirInvitation';
import { LanguageSwitcher, TranslationProvider } from './context/TranslationContext';
import { DEMO_INVITATION_DATA } from './types/invitation';

export default function App() {
  return (
    <div style={{ colorScheme: 'only light' }} className="w-full min-h-screen bg-[#0a1a14]">
      <TranslationProvider rawContent={DEMO_INVITATION_DATA}>
        <LanguageSwitcher />
        <EmeraldNoirInvitation />
      </TranslationProvider>
    </div>
  );
}
