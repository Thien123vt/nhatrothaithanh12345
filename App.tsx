
import React, { useState, useEffect } from 'react';
import { AppState, GlobalSettings, RoomConfig, MonthlyData, BillingPeriod } from './types';
import { INITIAL_SETTINGS, INITIAL_ROOMS, INITIAL_MONTHLY_DATA } from './constants';
import { Home, Settings, Lock, History, Image as ImageIcon, Save, BarChart3 } from 'lucide-react';
import InputDataView from './views/InputDataView';
import SettingsView from './views/SettingsView';
import PeriodManagementView from './views/PeriodManagementView';
import HistoryView from './views/HistoryView';
import ExportImagesView from './views/ExportImagesView';
import StatsView from './views/StatsView';

const LOCAL_STORAGE_KEY = 'thai_thanh_tro_v2'; 

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.uiFontSize) parsed.uiFontSize = 16;
      // Khắc phục dữ liệu bị lỗi nếu lỡ lưu nhầm object thay vì array
      if (parsed.rooms && !Array.isArray(parsed.rooms)) {
        parsed.rooms = INITIAL_ROOMS;
      }
      return parsed;
    }
    return {
      globalSettings: INITIAL_SETTINGS,
      rooms: INITIAL_ROOMS,
      currentData: INITIAL_MONTHLY_DATA,
      billingPeriod: { fromDate: '2026-01-10', toDate: '2026-02-10' },
      isLocked: false,
      uiFontSize: 16,
      history: []
    };
  });

  const [activeTab, setActiveTab] = useState<'input' | 'settings' | 'lock' | 'history' | 'export' | 'stats'>('input');

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateCurrentData = (newData: MonthlyData[]) => {
    setState(prev => ({ ...prev, currentData: newData }));
  };

  const updateGlobalSettings = (settings: GlobalSettings) => {
    setState(prev => ({ ...prev, globalSettings: settings }));
  };

  const updateRooms = (rooms: RoomConfig[]) => {
    setState(prev => ({ ...prev, rooms }));
  };

  const updatePeriod = (period: BillingPeriod) => {
    setState(prev => ({ ...prev, billingPeriod: period }));
  };

  const setFontSize = (size: number) => {
    setState(prev => ({ ...prev, uiFontSize: size }));
  };

  const handleRollover = () => {
    const historyEntry = {
      period: { ...state.billingPeriod },
      data: [...state.currentData],
      settingsAtTime: { ...state.globalSettings },
      roomsAtTime: [...state.rooms] // Sửa lỗi ở đây: Sử dụng [...] thay vì {...}
    };

    const newData = state.currentData.map(roomData => ({
      ...roomData,
      oldElectricity: roomData.newElectricity,
      oldWater: roomData.newWater,
      newElectricity: 0,
      newWater: 0,
      debt: 0
    }));

    const nextFrom = state.billingPeriod.toDate;
    const nextToDate = new Date(nextFrom);
    nextToDate.setMonth(nextToDate.setMonth(nextToDate.getMonth() + 1));
    const nextTo = nextToDate.toISOString().split('T')[0];

    setState(prev => ({
      ...prev,
      history: [historyEntry, ...prev.history],
      currentData: newData,
      billingPeriod: { fromDate: nextFrom, toDate: nextTo },
      isLocked: true
    }));
  };

  const handleResetPeriod = () => {
    if (state.history.length === 0) return;
    const last = state.history[0];
    
    // Đảm bảo dữ liệu khôi phục luôn là mảng
    const restoredRooms = Array.isArray(last.roomsAtTime) 
      ? last.roomsAtTime 
      : Object.values(last.roomsAtTime);

    setState(prev => ({
      ...prev,
      billingPeriod: last.period,
      currentData: last.data,
      globalSettings: last.settingsAtTime,
      rooms: restoredRooms,
      history: prev.history.slice(1),
      isLocked: false
    }));
  };

  const unlockOldReadings = () => {
    setState(prev => ({ ...prev, isLocked: false }));
  };

  return (
    <div 
      className="min-h-screen flex flex-col md:flex-row bg-slate-50 transition-[font-size] duration-200"
      style={{ fontSize: `${state.uiFontSize}px` }}
    >
      <aside className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 p-4 sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-yellow-400 p-2 rounded-lg shrink-0">
            <Home className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-slate-800 truncate">Thái Thanh</h1>
        </div>

        <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <NavItem 
            active={activeTab === 'input'} 
            onClick={() => setActiveTab('input')} 
            icon={<Save size={20}/>} 
            label="Nhập Liệu" 
          />
          <NavItem 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')} 
            icon={<BarChart3 size={20}/>} 
            label="Thống Kê" 
          />
          <NavItem 
            active={activeTab === 'lock'} 
            onClick={() => setActiveTab('lock')} 
            icon={<Lock size={20}/>} 
            label="Chốt Sổ" 
          />
          <NavItem 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            icon={<Settings size={20}/>} 
            label="Cài Đặt" 
          />
          <NavItem 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
            icon={<History size={20}/>} 
            label="Lịch Sử" 
          />
          <NavItem 
            active={activeTab === 'export'} 
            onClick={() => setActiveTab('export')} 
            icon={<ImageIcon size={20}/>} 
            label="Xuất Ảnh" 
          />
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'input' && (
            <InputDataView 
              state={state} 
              onDataChange={updateCurrentData} 
              onPeriodChange={updatePeriod}
            />
          )}
          {activeTab === 'stats' && (
            <StatsView state={state} />
          )}
          {activeTab === 'settings' && (
            <SettingsView 
              settings={state.globalSettings} 
              rooms={state.rooms}
              uiFontSize={state.uiFontSize}
              onSettingsChange={updateGlobalSettings}
              onRoomsChange={updateRooms}
              onFontSizeChange={setFontSize}
            />
          )}
          {activeTab === 'lock' && (
            <PeriodManagementView 
              isLocked={state.isLocked}
              onRollover={handleRollover}
              onReset={handleResetPeriod}
              onUnlock={unlockOldReadings}
            />
          )}
          {activeTab === 'history' && (
            <HistoryView history={state.history} />
          )}
          {activeTab === 'export' && (
            <ExportImagesView state={state} />
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap ${
      active 
        ? 'bg-yellow-50 text-yellow-700 font-semibold shadow-sm' 
        : 'text-slate-500 hover:bg-slate-50'
    }`}
  >
    <span className="shrink-0">{icon}</span>
    <span className="text-[0.9em]">{label}</span>
  </button>
);

export default App;
