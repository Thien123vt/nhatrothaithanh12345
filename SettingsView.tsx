
import React from 'react';
import { GlobalSettings, RoomConfig } from '../types';
import { Zap, Droplets, Wifi, Tv, ShieldCheck, Type } from 'lucide-react';

interface Props {
  settings: GlobalSettings;
  rooms: RoomConfig[];
  uiFontSize: number;
  onSettingsChange: (s: GlobalSettings) => void;
  onRoomsChange: (r: RoomConfig[]) => void;
  onFontSizeChange: (size: number) => void;
}

const SettingsView: React.FC<Props> = ({ settings, rooms, uiFontSize, onSettingsChange, onRoomsChange, onFontSizeChange }) => {
  const handleSettingsChange = (field: keyof GlobalSettings, value: string) => {
    onSettingsChange({ ...settings, [field]: parseInt(value, 10) || 0 });
  };

  const handleRoomChange = (roomId: string, field: keyof RoomConfig, value: any) => {
    const updated = rooms.map(r => r.id === roomId ? { ...r, [field]: value } : r);
    onRoomsChange(updated);
  };

  return (
    <div className="space-y-12">
      {/* 1. Global UI Font Size */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Giao diện</h2>
          <p className="text-slate-500">Tùy chỉnh hiển thị của ứng dụng.</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex items-center gap-4">
             <div className="bg-indigo-100 p-3 rounded-2xl text-indigo-600">
               <Type size={24} />
             </div>
             <div>
               <div className="font-bold text-slate-800">Cỡ chữ hệ thống</div>
               <div className="text-xs text-slate-400 uppercase font-black">Hiện tại: {uiFontSize}px</div>
             </div>
          </div>
          <div className="flex-1 flex items-center gap-4">
            <span className="text-xs font-bold text-slate-400">12px</span>
            <input 
              type="range" 
              min="12" 
              max="24" 
              step="1"
              value={uiFontSize}
              onChange={(e) => onFontSizeChange(parseInt(e.target.value, 10))}
              className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <span className="text-xs font-bold text-slate-400">24px</span>
          </div>
          <button 
            onClick={() => onFontSizeChange(16)}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            Mặc định (16px)
          </button>
        </div>
      </section>

      {/* 2. Global Prices */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Cài Đặt Đơn Giá</h2>
          <p className="text-slate-500">Thiết lập giá điện, nước và dịch vụ dùng chung.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <PriceInput 
            label="Điện (kw)" 
            value={settings.electricityPrice} 
            onChange={(v) => handleSettingsChange('electricityPrice', v)} 
            icon={<Zap size={18} className="text-yellow-500" />}
          />
          <PriceInput 
            label="Nước (m3)" 
            value={settings.waterPrice} 
            onChange={(v) => handleSettingsChange('waterPrice', v)} 
            icon={<Droplets size={18} className="text-blue-500" />}
          />
          <PriceInput 
            label="Wifi ĐT" 
            value={settings.wifiPhonePrice} 
            onChange={(v) => handleSettingsChange('wifiPhonePrice', v)} 
            icon={<Wifi size={18} className="text-indigo-500" />}
          />
          <PriceInput 
            label="Wifi TV" 
            value={settings.wifiTvPrice} 
            onChange={(v) => handleSettingsChange('wifiTvPrice', v)} 
            icon={<Tv size={18} className="text-purple-500" />}
          />
          <PriceInput 
            label="AN - Rác" 
            value={settings.securityTrashPrice} 
            onChange={(v) => handleSettingsChange('securityTrashPrice', v)} 
            icon={<ShieldCheck size={18} className="text-green-500" />}
          />
        </div>
      </section>

      {/* 3. Room Config */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Cấu Hình Phòng</h2>
          <p className="text-slate-500">Chỉnh sửa thông tin chi tiết từng phòng.</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm">
                <th className="p-4 font-semibold text-slate-700">Phòng</th>
                <th className="p-4 font-semibold text-slate-700">Người thuê / SĐT</th>
                <th className="p-4 font-semibold text-slate-700">Tiền phòng / Cọc</th>
                <th className="p-4 font-semibold text-slate-700 text-center">Wifi ĐT</th>
                <th className="p-4 font-semibold text-slate-700 text-center">Wifi TV</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-800">{room.name}</td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <input 
                        type="text" 
                        placeholder="Tên người thuê"
                        value={room.tenantName}
                        onChange={(e) => handleRoomChange(room.id, 'tenantName', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-[0.9em] outline-none focus:ring-1 focus:ring-yellow-400"
                      />
                      <input 
                        type="text" 
                        placeholder="Số điện thoại"
                        value={room.phone}
                        onChange={(e) => handleRoomChange(room.id, 'phone', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-[0.8em] outline-none"
                      />
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[0.7em] text-slate-400 uppercase font-bold">Giá:</span>
                        <input 
                          type="number" 
                          value={room.baseRent}
                          onChange={(e) => handleRoomChange(room.id, 'baseRent', parseInt(e.target.value, 10))}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-[0.9em] outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[0.7em] text-slate-400 uppercase font-bold">Cọc:</span>
                        <input 
                          type="number" 
                          value={room.deposit}
                          onChange={(e) => handleRoomChange(room.id, 'deposit', parseInt(e.target.value, 10))}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-[0.9em] outline-none"
                        />
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <input 
                      type="checkbox" 
                      checked={room.hasWifiPhone}
                      onChange={(e) => handleRoomChange(room.id, 'hasWifiPhone', e.target.checked)}
                      className="w-5 h-5 accent-yellow-400 rounded cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input 
                      type="checkbox" 
                      checked={room.hasWifiTv}
                      onChange={(e) => handleRoomChange(room.id, 'hasWifiTv', e.target.checked)}
                      className="w-5 h-5 accent-yellow-400 rounded cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

const PriceInput: React.FC<{ label: string, value: number, onChange: (v: string) => void, icon: React.ReactNode }> = ({ label, value, onChange, icon }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
    <div className="flex items-center gap-2 mb-2">
      <span className="shrink-0">{icon}</span>
      <span className="text-[0.7em] font-black text-slate-400 uppercase truncate">{label}</span>
    </div>
    <div className="relative">
      <input 
        type="number" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-0 pr-6 py-2 text-[1.2em] font-black text-slate-800 border-b-2 border-transparent focus:border-yellow-400 outline-none"
      />
      <span className="absolute right-0 bottom-2 text-slate-400 text-[0.7em]">đ</span>
    </div>
  </div>
);

export default SettingsView;
