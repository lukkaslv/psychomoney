import React, { useState, useEffect } from 'react';
import './App.css';

// ==================== ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ ====================

const BodyMap = ({ selectedZones = [], onBodyChange }) => {
  const zones = [
    { id: 'head', label: 'Голова', icon: '🧠' },
    { id: 'throat', label: 'Горло', icon: '🗣️' },
    { id: 'chest', label: 'Грудь', icon: '🫁' },
    { id: 'stomach', label: 'Живот', icon: '🤢' },
    { id: 'shoulders', label: 'Плечи', icon: '💪' }
  ];
  return (
    <div className="body-map-container">
      <h5>Где в теле ощущение?</h5>
      <div className="zones-grid">
        {zones.map(zone => (
          <button
            key={zone.id}
            type="button"
            className={`zone-btn ${selectedZones.includes(zone.id) ? 'active' : ''}`}
            onClick={() => {
              const newZones = selectedZones.includes(zone.id)
                ? selectedZones.filter(z => z !== zone.id)
                : [...selectedZones, zone.id];
              onBodyChange(newZones);
            }}
          >
             <span className="zone-icon">{zone.icon}</span>
             <span className="zone-label">{zone.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ==================== ОСНОВНОЙ КОМПОНЕНТ APP ====================

function App() {
  const VALID_CODES = ["1234", "5566", "7788", "9900"]; 

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('app_access_granted') === 'true';
  });

  const [safetyCheck, setSafetyCheck] = useState(() => {
    try {
      const saved = localStorage.getItem('safetyCheck');
      return saved ? JSON.parse(saved) : { agreedToTerms: false, currentState: 5 };
    } catch { return { agreedToTerms: false, currentState: 5 }; }
  });

  const [completedExercises, setCompletedExercises] = useState(() => {
    try {
      const saved = localStorage.getItem('completedExercises');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [stepCompletion, setStepCompletion] = useState(() => {
    try {
      const saved = localStorage.getItem('stepCompletion');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  const [journal, setJournal] = useState(() => {
    try {
      const saved = localStorage.getItem('therapyJournal');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  const [showSafety, setShowSafety] = useState(!safetyCheck.agreedToTerms);
  const [currentState, setCurrentState] = useState(safetyCheck.currentState);
  const [activeTab, setActiveTab] = useState('exercises');
  const [emergencyMode, setEmergencyMode] = useState(false);

  const exercises = [
    {
      id: 1,
      title: '💰 Базовая стабилизация',
      steps: ['Сядьте удобно', 'Найдите 5 предметов', '3 цикла дыхания 4-7-8', 'Таймер на 5 минут'],
      safetyLevel: 1
    },
    {
      id: 2,
      title: '🌊 Наблюдение без оценки',
      steps: ['Наблюдайте за мыслями', 'Запишите 3 мысли', 'Проверьте их полезность'],
      safetyLevel: 2
    }
  ];

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('safetyCheck', JSON.stringify({...safetyCheck, currentState}));
      localStorage.setItem('completedExercises', JSON.stringify(completedExercises));
      localStorage.setItem('stepCompletion', JSON.stringify(stepCompletion));
      localStorage.setItem('therapyJournal', JSON.stringify(journal));
    }
  }, [safetyCheck, completedExercises, stepCompletion, journal, currentState, isAuthenticated]);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
    if (newState < 4) setEmergencyMode(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('app_access_granted');
    setIsAuthenticated(false);
  };

  // --- КОМПОНЕНТЫ ЭКРАНОВ ---

  const AuthScreen = () => {
    const [input, setInput] = useState('');
    const handleLogin = (val) => {
      if (VALID_CODES.includes(val)) {
        setIsAuthenticated(true);
        localStorage.setItem('app_access_granted', 'true');
      } else if (val.length === 4) {
        alert("Код не верен");
        setInput('');
      }
    };

    return (
      <div className="auth-overlay">
        <div className="auth-container">
          <div className="lock-icon">🔐</div>
          <h2>Вход</h2>
          <div className="pin-dots">
            {[0, 1, 2, 3].map(i => <div key={i} className={`dot ${input.length > i ? 'active' : ''}`} />)}
          </div>
          <div className="numpad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map(n => (
              <button key={n} onClick={() => {
                if (n === 'C') setInput('');
                else if (n === '⌫') setInput(input.slice(0, -1));
                else if (input.length < 4) {
                  const next = input + n;
                  setInput(next);
                  if (next.length === 4) handleLogin(next);
                }
              }}>{n}</button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (!isAuthenticated) return <AuthScreen />;

  return (
    <div className="mobile-app">
      <header className="mobile-header">
        <h1>🛡️ Деньги и Психика</h1>
        <div className="state-pill">
          <span>Состояние: {currentState}</span>
          <input type="range" min="1" max="10" value={currentState} onChange={(e) => handleStateChange(parseInt(e.target.value))} />
        </div>
      </header>

      <main className="mobile-content">
        {activeTab === 'exercises' ? (
          <div className="exercises-list">
            {exercises.map(ex => (
              <div key={ex.id} className={`mobile-card safety-${ex.safetyLevel}`}>
                <h3>{ex.title}</h3>
                <div className="mobile-steps">
                  {ex.steps.map((s, i) => (
                    <label key={i} className="mobile-step-item">
                      <input type="checkbox" checked={!!stepCompletion[`${ex.id}-${i}`]} onChange={() => setStepCompletion(prev => ({...prev, [`${ex.id}-${i}`]: !prev[`${ex.id}-${i}`]}))} />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
                <textarea 
                  placeholder="Ваши инсайты..." 
                  value={journal[ex.id]?.notes || ''} 
                  onChange={(e) => setJournal(prev => ({...prev, [ex.id]: {...prev[ex.id], notes: e.target.value}}))}
                />
                <BodyMap 
                  selectedZones={journal[ex.id]?.bodyZones || []} 
                  onBodyChange={(z) => setJournal(prev => ({...prev, [ex.id]: {...prev[ex.id], bodyZones: z}}))} 
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="journal-list">
            <h2>Ваш журнал</h2>
            <button className="logout-btn" onClick={handleLogout}>Выйти из системы</button>
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <button className={activeTab === 'exercises' ? 'active' : ''} onClick={() => setActiveTab('exercises')}>🧘 Упражнения</button>
        <button className={activeTab === 'journal' ? 'active' : ''} onClick={() => setActiveTab('journal')}>📖 Журнал</button>
      </nav>
    </div>
  );
}

export default App;