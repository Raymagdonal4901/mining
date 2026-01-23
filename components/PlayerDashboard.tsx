import React, { useState, useEffect } from 'react';
import { Plus, Hammer, LogOut, User as UserIcon, Coins, TrendingUp, Bell, CheckCircle2, AlertCircle, History, PlusCircle, Wallet, ArrowUpRight, Gift, Dices, Clock, BookOpen, Settings } from 'lucide-react';
import { RigCard } from './RigCard';
import { InvestmentModal } from './InvestmentModal';
import { WithdrawModal } from './WithdrawModal';
import { DepositModal } from './DepositModal';
import { LootBoxModal } from './LootBoxModal';
import { LootRatesModal } from './LootRatesModal';
import { HistoryModal } from './HistoryModal';
import { UserGuideModal } from './UserGuideModal';
import { GiftSystemModal } from './GiftSystemModal';
import { GoldRain } from './GoldRain';
import { SettingsModal } from './SettingsModal';
import { OilRig, User, Rarity, Notification } from '../types';
import { CURRENCY, RigPreset, MAX_RIGS_PER_USER, RARITY_SETTINGS, GIFT_CYCLE_DAYS } from '../constants';
import { MockDB } from '../services/db';

interface PlayerDashboardProps {
  initialUser: User;
  onLogout: () => void;
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({ initialUser, onLogout }) => {
  // --- Auth/User State ---
  const [user, setUser] = useState<User>(initialUser);

  // --- Game State ---
  const [rigs, setRigs] = useState<OilRig[]>([]);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isGiftSystemOpen, setIsGiftSystemOpen] = useState(true); // Default open on login
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasPendingTx, setHasPendingTx] = useState(false);

  // --- Animation State ---
  const [showGoldRain, setShowGoldRain] = useState(false);

  // --- Loot Box State ---
  const [lootResult, setLootResult] = useState<{ rarity: Rarity, bonus: number } | null>(null);

  // Initial Data Load
  useEffect(() => {
    refreshData();
  }, []);

  // Helper to add notification with auto-dismiss
  const addNotification = (notif: Notification) => {
    setNotifications(prev => [...prev, notif]);
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
    }, 10000);
  };

  // Notification Polling
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData(); // Refresh to check for transaction status updates
      const msgs = MockDB.getUserNotifications(user.id);
      if (msgs.length > 0) {
        msgs.forEach(n => {
          MockDB.markNotificationRead(n.id);
          addNotification(n);
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [user.id]);

  const refreshData = () => {
    // 1. Refresh User Data (Balance/QR)
    const bal = MockDB.getUserBalance(user.id);
    setUser(prev => {
      // Retrieve latest session data to get updates like QR code
      const stored = JSON.parse(localStorage.getItem('oil_baron_session') || '{}');
      return { ...prev, balance: bal, bankQrCode: stored.bankQrCode };
    });

    // 2. Refresh Rigs
    const myRigs = MockDB.getMyRigs(user.id);
    setRigs(myRigs);

    // 3. Check Pending Transactions
    const txs = MockDB.getTransactions(user.id);
    const pending = txs.some(t => t.status === 'PENDING');
    setHasPendingTx(pending);
  };

  const calculateLoot = (): { rarity: Rarity, bonus: number } => {
    const rand = Math.random() * 100;
    if (rand < 80) return { rarity: 'COMMON', bonus: RARITY_SETTINGS.COMMON.bonus };
    if (rand < 91) return { rarity: 'RARE', bonus: RARITY_SETTINGS.RARE.bonus };
    if (rand < 96) return { rarity: 'SUPER_RARE', bonus: RARITY_SETTINGS.SUPER_RARE.bonus };
    if (rand < 99) return { rarity: 'EPIC', bonus: RARITY_SETTINGS.EPIC.bonus };
    return { rarity: 'LEGENDARY', bonus: RARITY_SETTINGS.LEGENDARY.bonus };
  };

  const handlePurchase = (preset: RigPreset) => {
    if (rigs.length >= MAX_RIGS_PER_USER) {
      alert(`พื้นที่สัมปทานเต็มแล้ว สูงสุด ${MAX_RIGS_PER_USER} เครื่อง`);
      return;
    }

    const loot = calculateLoot();
    const newBalance = user.balance - preset.price;
    MockDB.updateBalance(user.id, newBalance);

    MockDB.logTransaction({
      userId: user.id,
      type: 'ASSET_PURCHASE',
      amount: -preset.price,
      status: 'COMPLETED',
      description: `ซื้อ: ${preset.name}`
    });

    const totalDailyProfit = preset.dailyProfit + loot.bonus;
    const ratePerSecond = totalDailyProfit / 86400;

    const newRig: OilRig = {
      id: Math.random().toString(36).substr(2, 9),
      ownerId: user.id,
      name: preset.name,
      investment: preset.price,
      durationMonths: preset.durationMonths,
      dailyProfit: preset.dailyProfit,
      bonusProfit: loot.bonus,
      rarity: loot.rarity,
      ratePerSecond: ratePerSecond,
      purchasedAt: Date.now(),
      lastClaimAt: Date.now(),
      lastGiftAt: Date.now(), // Init Gift Timer
    };

    MockDB.addRig(newRig);
    refreshData();
    setLootResult(loot);
  };

  const handleClaim = (rigId: string, claimedAmount: number) => {
    const rig = rigs.find(r => r.id === rigId);
    if (!rig) return;

    MockDB.createClaimRequest({
      userId: user.id,
      username: user.username,
      rigId: rig.id,
      rigName: rig.name,
      amount: claimedAmount
    });

    const updatedRig = { ...rig, lastClaimAt: Date.now() };
    MockDB.updateRig(updatedRig);

    refreshData();

    addNotification({
      id: Date.now().toString(),
      userId: user.id,
      message: `เก็บเกี่ยวสำเร็จ: ${claimedAmount.toFixed(4)} ${CURRENCY}`,
      type: 'SUCCESS',
      read: false,
      timestamp: Date.now()
    });
  };

  // Logic for Special Gift (30 Days)
  const handleGiftClaim = (rigId: string) => {
    const rig = rigs.find(r => r.id === rigId);
    if (!rig) return;

    const loot = calculateLoot();

    // Update Rig: Add bonus profit and reset gift timer
    const updatedRig = {
      ...rig,
      bonusProfit: rig.bonusProfit + loot.bonus,
      lastGiftAt: Date.now()
    };

    MockDB.updateRig(updatedRig);
    refreshData();
    setLootResult(loot); // Trigger Modal

    addNotification({
      id: Date.now().toString(),
      userId: user.id,
      message: `รับกล่องของขวัญครบรอบ 30 วัน!`,
      type: 'SUCCESS',
      read: false,
      timestamp: Date.now()
    });
  };

  const handleWithdraw = (amount: number) => {
    try {
      MockDB.createWithdrawalRequest(user.id, user.username, amount);
      refreshData();

      setShowGoldRain(true);
      setTimeout(() => setShowGoldRain(false), 5000);

      addNotification({
        id: Date.now().toString(),
        userId: user.id,
        message: `ส่งคำร้องขอถอนเงินจำนวน ${amount.toLocaleString()} ${CURRENCY} แล้ว`,
        type: 'INFO',
        read: false,
        timestamp: Date.now()
      });
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleSaveQr = (base64: string) => {
    MockDB.updateUserQr(user.id, base64);
    refreshData();
  };

  const handleDepositSuccess = () => {
    refreshData();
  };

  return (
    <div className="min-h-screen font-sans pb-20 bg-stone-950 text-stone-200">

      {showGoldRain && <GoldRain />}

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-yellow-900/30 shadow-2xl">
        <div className="w-full px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 p-2 rounded-sm shadow-[0_0_15px_rgba(234,179,8,0.5)]">
              <Hammer size={24} className="text-stone-900" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-600 tracking-tight">GOLD RUSH</h1>
            </div>
          </div>

          <div className="flex items-center gap-6">

            {/* Guide Button */}
            <button
              onClick={() => setIsGuideOpen(true)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-800 bg-blue-900/10 text-blue-400 hover:bg-blue-900/30 transition-colors text-xs font-bold uppercase tracking-wider"
            >
              <BookOpen size={14} /> คู่มือการใช้งาน
            </button>

            {/* User Info */}
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] text-yellow-700 uppercase tracking-widest font-bold">ผู้สำรวจ (User)</span>
              <span className="text-sm font-bold text-stone-300 flex items-center gap-2">
                {user.username}
              </span>
            </div>

            <div className="h-8 w-px bg-stone-800 hidden sm:block"></div>

            {/* History Button */}
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="relative p-2 text-stone-500 hover:text-yellow-500 transition-colors bg-stone-900 border border-stone-800 rounded hover:border-yellow-600"
              title="ประวัติธุรกรรม"
            >
              <History size={20} />
              {hasPendingTx && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              )}
            </button>

            {/* Wallet Display & Separated Actions */}
            <div className="flex items-center gap-3 bg-stone-900/50 p-1.5 rounded-lg border border-stone-800">

              {/* Balance Display */}
              <div className="flex flex-col items-end px-2 mr-2 border-r border-stone-800">
                <span className="text-[10px] text-stone-500 uppercase tracking-widest leading-none mb-1">ยอดเงินคงเหลือ</span>
                <span className="text-lg font-mono font-bold text-white tabular-nums leading-none">
                  {user.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-stone-500">{CURRENCY}</span>
                </span>
              </div>

              {/* Separated Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setIsDepositModalOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded text-xs font-bold uppercase flex items-center gap-1 transition-colors shadow-lg shadow-emerald-900/20"
                >
                  <PlusCircle size={14} /> ฝากเงิน
                </button>
                <button
                  onClick={() => setIsWithdrawModalOpen(true)}
                  className="bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-600 px-3 py-1.5 rounded text-xs font-bold uppercase flex items-center gap-1 transition-colors hover:text-white hover:border-stone-500"
                >
                  <Wallet size={14} /> <span className="hidden sm:inline">ถอนเงิน</span>
                </button>
              </div>
            </div>

            {/* Settings Button */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="text-stone-500 hover:text-yellow-500 transition-colors p-2"
              title="ตั้งค่า"
            >
              <Settings size={20} />
            </button>

            <button
              onClick={onLogout}
              className="text-stone-500 hover:text-red-400 transition-colors p-2"
              title="ออกจากระบบ"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="w-full px-6 py-8">

        {/* Dashboard Headers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Stat Card 1 */}
          <div className="bg-stone-900 p-6 border-l-4 border-yellow-600 shadow-xl relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Hammer size={60} />
            </div>
            <div className="text-stone-500 text-xs uppercase tracking-widest font-bold mb-2">เหมืองที่ทำงานอยู่</div>
            <div className="text-4xl font-display font-bold text-white">
              {rigs.length} <span className="text-lg text-stone-600 font-sans font-normal">/ {MAX_RIGS_PER_USER}</span>
            </div>
          </div>

          {/* Stat Card 2 */}
          <div className="bg-stone-900 p-6 border-l-4 border-green-600 shadow-xl relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <TrendingUp size={60} />
            </div>
            <div className="text-stone-500 text-xs uppercase tracking-widest font-bold mb-2">ผลตอบแทนรายวันโดยประมาณ</div>
            <div className="text-4xl font-display font-bold text-green-400">
              {rigs.reduce((acc, rig) => acc + rig.dailyProfit + (rig.bonusProfit || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} <span className="text-sm text-stone-500">{CURRENCY}</span>
            </div>
          </div>

          {/* Buy Action */}
          <button
            onClick={() => setIsBuyModalOpen(true)}
            className="bg-gradient-to-br from-yellow-700 to-yellow-900 hover:from-yellow-600 hover:to-yellow-800 text-white p-1 shadow-xl transform transition-all hover:scale-[1.02] active:scale-[0.98] border border-yellow-600/30 group"
          >
            <div className="h-full w-full border border-yellow-500/20 bg-stone-900/50 flex flex-col items-center justify-center p-4 backdrop-blur-sm group-hover:bg-transparent transition-colors">
              <Plus size={32} className="mb-2 text-yellow-400" />
              <span className="font-display font-bold uppercase tracking-wider text-yellow-100">ซื้อเครื่องจักรใหม่</span>
            </div>
          </button>
        </div>

        {/* Rig Grid */}
        {rigs.length === 0 ? (
          <div className="text-center py-24 bg-stone-900/50 border border-stone-800 border-dashed rounded-lg">
            <div className="inline-block p-6 bg-stone-900 rounded-full mb-6 border border-stone-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <Coins size={48} className="text-stone-600" />
            </div>
            <h3 className="text-2xl font-display font-bold text-stone-300 mb-2">ยังไม่มีการทำเหมือง</h3>
            <p className="text-stone-500 max-w-md mx-auto mb-8 font-light">สัมปทานเหมืองของคุณยังว่างอยู่ เริ่มต้นซื้อเครื่องจักรเพื่อขุดหาทองคำ</p>
            <button
              onClick={() => setIsBuyModalOpen(true)}
              className="bg-yellow-600 hover:bg-yellow-500 text-stone-950 px-8 py-3 font-bold font-display tracking-widest shadow-lg transition-all hover:shadow-[0_0_20px_rgba(234,179,8,0.4)]"
            >
              เริ่มขุดเหมือง
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
            {rigs.map(rig => (
              <RigCard
                key={rig.id}
                rig={rig}
                onClaim={handleClaim}
                onClaimGift={handleGiftClaim}
              />
            ))}
          </div>
        )}
      </main>

      {/* Notifications Toast Container */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-2xl border backdrop-blur-md animate-in slide-in-from-right duration-500 fade-in w-80 ${n.type === 'SUCCESS' ? 'bg-emerald-950/80 border-emerald-500/50' :
            n.type === 'ERROR' ? 'bg-red-950/80 border-red-500/50' :
              n.type === 'INFO' ? 'bg-blue-950/80 border-blue-500/50' : 'bg-stone-900/80 border-stone-700'
            }`}>
            <div className={`p-1 rounded-full ${n.type === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' : n.type === 'INFO' ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'}`}>
              {n.type === 'SUCCESS' ? <CheckCircle2 size={18} /> : n.type === 'INFO' ? <Bell size={18} /> : <AlertCircle size={18} />}
            </div>
            <div>
              <h4 className={`text-sm font-bold ${n.type === 'SUCCESS' ? 'text-emerald-400' : n.type === 'INFO' ? 'text-blue-400' : 'text-red-400'}`}>
                {n.type === 'SUCCESS' ? 'ทำรายการสำเร็จ' : n.type === 'INFO' ? 'ส่งคำร้องแล้ว' : 'แจ้งเตือน'}
              </h4>
              <p className="text-xs text-stone-300 mt-1">{n.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      <InvestmentModal
        isOpen={isBuyModalOpen}
        onClose={() => setIsBuyModalOpen(false)}
        onConfirm={handlePurchase}
        onOpenRates={() => setIsRatesModalOpen(true)}
        walletBalance={user.balance}
        currentRigCount={rigs.length}
        maxRigs={MAX_RIGS_PER_USER}
      />

      <WithdrawModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        walletBalance={user.balance}
        onWithdraw={handleWithdraw}
        savedQrCode={user.bankQrCode}
        onSaveQr={handleSaveQr}
      />

      <DepositModal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        onDepositSuccess={handleDepositSuccess}
      />

      {/* History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        userId={user.id}
      />

      {/* User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Gift System Info Modal (Popup on Login) */}
      <GiftSystemModal
        isOpen={isGiftSystemOpen}
        onClose={() => setIsGiftSystemOpen(false)}
      />

      {/* Loot Box Modal */}
      {lootResult && (
        <LootBoxModal
          isOpen={!!lootResult}
          rarity={lootResult.rarity}
          bonus={lootResult.bonus}
          onClose={() => setLootResult(null)}
        />
      )}

      {/* Loot Rates Info Modal */}
      <LootRatesModal
        isOpen={isRatesModalOpen}
        onClose={() => setIsRatesModalOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userId={user.id}
        onSuccess={refreshData}
      />

      <style>{`
        @keyframes wiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
      `}</style>

    </div>
  );
};