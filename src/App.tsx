import { useGameStore } from '@/store/useGameStore';
import { MainMenu } from '@/components/MainMenu/MainMenu';
import { RiskPrompt } from '@/components/RiskPrompt/RiskPrompt';
import { ResourceAllocation } from '@/components/ResourceAllocation/ResourceAllocation';
import { Settlement } from '@/components/Settlement/Settlement';
import { NewGamePlus } from '@/components/NewGamePlus/NewGamePlus';

export default function App() {
  const { phase } = useGameStore();

  const renderPhase = () => {
    switch (phase) {
      case 'menu':
        return <MainMenu />;
      case 'risk':
        return <RiskPrompt />;
      case 'allocation':
        return <ResourceAllocation />;
      case 'settlement':
        return <Settlement />;
      case 'newgameplus':
        return <NewGamePlus />;
      default:
        return <MainMenu />;
    }
  };

  return (
    <div className="min-h-screen font-body">
      {renderPhase()}
    </div>
  );
}
