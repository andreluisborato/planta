import React, { useState, useCallback, useEffect } from 'react';
import { Season, PlantSuggestion, PlantType, User } from './types';
import { getPlantingSuggestions } from './services/geminiService';
import Header from './components/Header';
import SeasonSelector from './components/SeasonSelector';
import MonthSelector from './components/MonthSelector';
import PlantTypeSelector from './components/PlantTypeSelector';
import PlantingGuide from './components/PlantingGuide';
import LoadingSpinner from './components/LoadingSpinner';
import Footer from './components/Footer';
import ChatbotFAB from './components/ChatbotFAB';
import ChatbotWindow from './components/ChatbotWindow';
import Auth from './components/Auth';
import PlantScheduler from './components/PlantScheduler';
import MyGarden from './components/MyGarden';


type AppView = 'AUTH' | 'MAIN_FLOW' | 'SCHEDULING' | 'MY_GARDEN';

const App: React.FC = () => {
  // View management
  const [appView, setAppView] = useState<AppView>('AUTH');

  // Auth state
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  
  // Main flow state
  const [selectedSeason, setSelectedSeason] = useState<Season | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedPlantType, setSelectedPlantType] = useState<PlantType | null>(null);
  const [plantingData, setPlantingData] = useState<PlantSuggestion[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Scheduling state
  const [plantToSchedule, setPlantToSchedule] = useState<PlantSuggestion | null>(null);

  // Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Check for logged in user on initial load
  useEffect(() => {
    const loggedInUser = sessionStorage.getItem('currentUser');
    if (loggedInUser) {
      setCurrentUser(loggedInUser);
      setAppView('MAIN_FLOW');
    } else {
      setAppView('AUTH');
    }
  }, []);

  const resetMainFlow = () => {
    setSelectedSeason(null);
    setSelectedMonth(null);
    setSelectedPlantType(null);
    setPlantingData(null);
    setError(null);
    setPlantToSchedule(null);
    setAppView('MAIN_FLOW');
  };

  const handleRegister = useCallback(async (username: string, pass: string) => {
    const usersJSON = localStorage.getItem('seasonalPlantingUsers');
    const users: User[] = usersJSON ? JSON.parse(usersJSON) : [];
    
    if (users.some(user => user.username.toLowerCase() === username.toLowerCase())) {
        throw new Error('Este nome de usuário já existe.');
    }

    const newUser: User = { username, password: pass };
    users.push(newUser);
    localStorage.setItem('seasonalPlantingUsers', JSON.stringify(users));
    
    sessionStorage.setItem('currentUser', username);
    setCurrentUser(username);
    setAuthError(null);
    setAppView('MAIN_FLOW');
  }, []);

  const handleLogin = useCallback(async (username: string, pass: string) => {
    const usersJSON = localStorage.getItem('seasonalPlantingUsers');
    const users: User[] = usersJSON ? JSON.parse(usersJSON) : [];

    const foundUser = users.find(user => user.username.toLowerCase() === username.toLowerCase() && user.password === pass);

    if (foundUser) {
        sessionStorage.setItem('currentUser', foundUser.username);
        setCurrentUser(foundUser.username);
        setAuthError(null);
        setAppView('MAIN_FLOW');
    } else {
        throw new Error('Nome de usuário ou senha incorretos.');
    }
  }, []);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('currentUser');
    setCurrentUser(null);
    resetMainFlow();
    setIsChatOpen(false);
    setAppView('AUTH');
  }, []);


  const handleSeasonSelect = useCallback((season: Season) => {
    setSelectedSeason(season);
    setSelectedMonth(null);
    setSelectedPlantType(null);
    setPlantingData(null);
    setError(null);
  }, []);
  
  const handleMonthSelect = useCallback((month: string) => {
    setSelectedMonth(month);
    setSelectedPlantType(null);
    setPlantingData(null);
    setError(null);
  }, []);

  const handlePlantTypeSelect = useCallback(async (plantType: PlantType) => {
    if (!selectedSeason || !selectedMonth) return;

    setSelectedPlantType(plantType);
    setIsLoading(true);
    setError(null);
    setPlantingData(null);

    try {
      const data = await getPlantingSuggestions(selectedMonth, selectedSeason, plantType);
      setPlantingData(data);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedSeason, selectedMonth]);

  const handleSchedulePlant = useCallback((plant: PlantSuggestion) => {
    setPlantToSchedule(plant);
    setAppView('SCHEDULING');
  }, []);

  const handleBack = useCallback(() => {
    if (plantingData || error) {
        setPlantingData(null);
        setError(null);
        setSelectedPlantType(null);
    } else if (selectedPlantType) {
        setSelectedPlantType(null);
    } else if (selectedMonth) {
        setSelectedMonth(null);
    } else if (selectedSeason) {
        setSelectedSeason(null);
    }
  }, [plantingData, error, selectedPlantType, selectedMonth, selectedSeason]);

  const renderMainFlow = () => {
    if (!selectedSeason) {
      return (
        <div className="text-center animate-fade-in">
            <h2 className="text-3xl font-bold text-green-800 mb-8">Qual estação você prefere?</h2>
            <SeasonSelector onSelect={handleSeasonSelect} selectedSeason={null} isLoading={false} />
        </div>
      );
    }

    if (!selectedMonth) {
        return <MonthSelector season={selectedSeason} onSelectMonth={handleMonthSelect} onBack={handleBack} isLoading={isLoading} />;
    }

    if (!selectedPlantType) {
        return <PlantTypeSelector onSelectPlantType={handlePlantTypeSelect} onBack={handleBack} isLoading={isLoading} />;
    }

    if (isLoading) {
      return <LoadingSpinner />;
    }
    
    if (error) {
      return (
        <div className="text-center p-8">
          <div className="bg-red-100 border border-red-400 text-red-700 rounded-lg p-6">
            <p className="font-bold">Oops! Algo deu errado.</p>
            <p>{error}</p>
          </div>
           <button onClick={handleBack} className="mt-6 text-green-700 hover:text-green-900 font-semibold transition-colors">&larr; Voltar</button>
        </div>
      );
    }
    
    if (plantingData) {
      return (
        <div className="animate-fade-in">
            <div className="mb-8 text-center">
                 <button onClick={handleBack} className="text-green-700 hover:text-green-900 font-semibold transition-colors">&larr; Voltar para os tipos de planta</button>
            </div>
            <PlantingGuide 
                season={selectedSeason} 
                month={selectedMonth} 
                plantType={selectedPlantType} 
                data={plantingData} 
                onSchedulePlant={handleSchedulePlant}
            />
        </div>
      );
    }
    
    return null;
  };

  const renderContent = () => {
    switch (appView) {
        case 'AUTH':
            return (
                <main className="flex-grow container mx-auto px-4 py-8 flex items-center justify-center">
                    <Auth 
                        onLogin={handleLogin} 
                        onRegister={handleRegister}
                        authError={authError}
                        setAuthError={setAuthError}
                    />
                </main>
            );
        case 'SCHEDULING':
            if (plantToSchedule && currentUser) {
                return (
                     <main className="flex-grow container mx-auto px-4 py-8">
                        <PlantScheduler 
                            plant={plantToSchedule}
                            currentUser={currentUser}
                            onBack={() => setAppView('MAIN_FLOW')}
                            // FIX: Corrected typo from `setAppVw` to `setAppView`.
                            onScheduleComplete={() => setAppView('MY_GARDEN')}
                        />
                     </main>
                );
            }
            setAppView('MAIN_FLOW');
            return null;
        case 'MY_GARDEN':
            if (currentUser) {
                return (
                    <main className="flex-grow container mx-auto px-4 py-8">
                        <MyGarden 
                            currentUser={currentUser} 
                            onBack={resetMainFlow} 
                        />
                    </main>
                );
            }
            setAppView('AUTH');
            return null;
        case 'MAIN_FLOW':
        default:
            return (
                <main className="flex-grow container mx-auto px-4 py-8">
                    <div className="mt-12">
                        {renderMainFlow()}
                    </div>
                </main>
            );
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-amber-50 text-gray-800 font-sans">
      <Header 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        onNavigateToGarden={() => setAppView('MY_GARDEN')} 
      />
      {renderContent()}
      <Footer />
      {appView !== 'AUTH' && <ChatbotFAB onOpen={() => setIsChatOpen(true)} />}
      {isChatOpen && <ChatbotWindow onClose={() => setIsChatOpen(false)} />}
    </div>
  );
};

export default App;