import ToolGuide from './components/ToolGuide';
import React, { useState, useEffect } from 'react';
import ToolIcon from './components/ToolIcon';
import WaferVisual from './components/WaferVisual';
import UsageDashboard from './components/UsageDashboard';
import {recordToolClick} from './utils/usageAnalytics.mjs';
import {
  supabase,
  supabaseAdmin,
  signInWithPortalAccount,
  signInWithAdminAccount,
} from './utils/supabaseClient';
import { 
  TrendingUp, 
  Calendar, 
  BarChart3, 
  LineChart, 
  GitBranch, 
  Shield, 
  ExternalLink,
  Lock,
  Layers,
  Mail,
  Github,
  Settings,
  X,
  AlertCircle,
  RotateCw,
  MessageSquare,
  Eye,
  EyeOff,
  LogOut
} from 'lucide-react';
// 自適應動態路徑解析器
const getToolUrl = (tool) => {
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const isPortalDevServer = isLocalhost && window.location.port === '3100';
  if (isPortalDevServer) {
    return tool.devUrl;
  }
  // 判斷是否為 Web 伺服器 (如 Github Pages)
  if (window.location.protocol.startsWith('http')) {
    return tool.ghPagesUrl;
  }
  // 本地雙擊運行 (file://)
  return tool.localPath;
};

const PP00_AGENT_FLOATING_URL =
  'https://m365.cloud.microsoft/chat/?titleId=T_126fce13-a8f5-48aa-a938-46e38c81a75b';

function LoginView({ checkingSession = false }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDisabled = checkingSession || isSubmitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (isDisabled) return;
    if (!account.trim() || !password) {
      setError('請輸入帳號與密碼。');
      return;
    }
    if (!supabase) {
      setError('尚未設定 Supabase 連線，無法登入。');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: authError, status: authStatus } =
        await signInWithPortalAccount(account, password);

      if (authError) {
        setError(
          authStatus === 401
            ? '帳號或密碼錯誤，請確認後再試。'
            : authError.message === 'Supabase 尚未設定。'
              ? '尚未設定 Supabase 連線，無法登入。'
              : 'Supabase 連線失敗，請稍後再試。',
        );
        return;
      }

      setPassword('');
    } catch (authError) {
      console.error('Supabase 登入請求失敗：', authError);
      setError('Supabase 連線失敗，請稍後再試。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-container login-shell">
      <header className="portal-header">
        <div className="brand-section">
          <img src="./logo.png" alt="PP00 Tool Portal Logo" className="brand-logo" />
          <div className="brand-info">
            <h1>PP00 Tool Portal</h1>
            <p>PP00 NOR FLASH 應用程式入口網站系統</p>
          </div>
        </div>
        <div className="system-status login-system-status">
          <span className="status-dot"></span>
          <span>{checkingSession ? 'CHECKING SESSION' : 'SECURE ACCESS - AUTH REQUIRED'}</span>
        </div>
      </header>

      <main className="login-main">
        <section className="bento-card login-card">
          <div className="card-glow"></div>
          <div className="login-mark" aria-hidden="true">
            <Lock size={22} />
          </div>
          <span className="login-kicker">PP00 / Secure Workspace</span>
          <h2 className="login-title">登入 PP00 Tool Portal</h2>
          <p className="login-description">
            {checkingSession
              ? '正在確認工作階段，請稍候…'
              : '請使用 PP00 Portal 授權帳號登入工作區。'}
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-form-group">
              <label className="login-label" htmlFor="portal-account">帳號</label>
              <input
                id="portal-account"
                name="account"
                className="login-input"
                type="text"
                value={account}
                onChange={(event) => setAccount(event.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                placeholder="請輸入帳號"
                required
                disabled={isDisabled}
              />
            </div>

            <div className="login-form-group">
              <label className="login-label" htmlFor="portal-password">密碼</label>
              <div className="password-field">
                <input
                  id="portal-password"
                  name="password"
                  className="login-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="請輸入密碼"
                  required
                  disabled={isDisabled}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                  title={showPassword ? '隱藏密碼' : '顯示密碼'}
                  disabled={isDisabled}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="login-submit" disabled={isDisabled}>
              <Lock size={16} aria-hidden="true" />
              <span>{checkingSession ? '確認中…' : isSubmitting ? '登入驗證中…' : '登入工作區'}</span>
            </button>
          </form>

          <p className="login-support">登入驗證由 Supabase Auth 提供。</p>
        </section>
      </main>

      <footer className="portal-footer">
        <div className="footer-left">
          <p>© 2026 <span className="footer-author">PP32 YPLu (Desmond Lyu)</span>. All rights reserved.</p>
        </div>
        <div className="footer-right">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={14} />
            <span>Licence: MIT</span>
          </div>
          <span>|</span>
          <span style={{ color: 'var(--text-muted)' }}>Version 1.5.0</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [activeTool, setActiveTool] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    if (activeTool) {
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    }

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [activeTool]);

  // 後台管理狀態與驗證邏輯
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminView, setAdminView] = useState('access');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  
  // 1. 卡片離線狀態：優先抓 localStorage 作為預設與 Fallback 基礎
  const [offlineTools, setOfflineTools] = useState(() => {
    const defaultOffline = {
      'tto-analysis': false,
      'jb-booking': false,
      'dl-to-excel': false,
      'cz-dataset': false,
      'dl-analysis': false,
      'yield-summary': false,
      'cp-mss-converter': false,
      'dongle-summary': false,
      'writer': false,
      'eng_report': false,  // 預設 active，由 Supabase tool_statuses 資料列覆蓋
      'te_tto': false,
      'datasheet-diff': false
    };
    try {
      const saved = localStorage.getItem('pp00_offline_tools');
      if (saved) {
        return { ...defaultOffline, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('讀取 localStorage 失敗：', e);
    }
    return defaultOffline;
  });

  // 從 Supabase 還原登入狀態並監聽 Auth
  useEffect(() => {
    if (!supabase) {
      console.log('Supabase 未設定，Portal 將停留在登入頁。');
      setAuthReady(true);
      return;
    }

    let isMounted = true;
    supabase.auth.getSession()
      .then(({ data: { session: currentSession } }) => {
        if (!isMounted) return;
        setSession(currentSession);
        setAuthReady(true);
      })
      .catch((error) => {
        console.error('讀取 Supabase 登入狀態失敗：', error);
        if (isMounted) setAuthReady(true);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabaseAdmin) {
      setIsAdminLoggedIn(false);
      return;
    }

    let isMounted = true;
    supabaseAdmin.auth.getSession()
      .then(({ data: { session: adminSession } }) => {
        if (isMounted) setIsAdminLoggedIn(!!adminSession);
      })
      .catch((error) => {
        console.error('讀取管理後台登入狀態失敗：', error);
        if (isMounted) setIsAdminLoggedIn(false);
      });

    const { data: { subscription } } = supabaseAdmin.auth.onAuthStateChange(
      (_event, nextSession) => setIsAdminLoggedIn(!!nextSession),
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 僅在登入後讀取工具狀態
  useEffect(() => {
    if (!supabase || !session) return;

    const fetchStatuses = async () => {
      try {
        const { data, error } = await supabase.from('tool_statuses').select('id, is_offline');
        if (error) {
          console.error('從 Supabase 讀取卡片狀態失敗，將採用本地狀態：', error);
          return;
        }
        if (data) {
          const statusMap = {};
          data.forEach(row => {
            statusMap[row.id] = row.is_offline;
          });
          setOfflineTools(prev => {
            const updated = { ...prev, ...statusMap };
            localStorage.setItem('pp00_offline_tools', JSON.stringify(updated));
            return updated;
          });
        }
      } catch (error) {
        console.error('從 Supabase 讀取卡片狀態失敗，將採用本地狀態：', error);
      }
    };

    fetchStatuses();
  }, [session]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    
    // 如果沒有配置 Supabase，直接拒絕登入，不再保留任何本地雜湊後門
    if (!supabaseAdmin) {
      setAdminError('未設定 Supabase 雲端資料庫，無法使用管理員登入功能！');
      return;
    }

    try {
      const { error, status } = await signInWithAdminAccount(
        adminUsername,
        adminPassword,
      );

      if (error) {
        setAdminError(
          status === 401
            ? '管理員登入失敗，請確認帳號與密碼。'
            : status === 403
              ? '管理員權限尚未設定，請先完成 Supabase 後台設定。'
              : error.message === 'Supabase 尚未設定。'
                ? '未設定 Supabase 雲端資料庫，無法使用管理員登入功能！'
                : 'Supabase 連線失敗，請稍後再試。',
        );
      } else {
        setAdminPassword('');
      }
    } catch (err) {
      setAdminError('連線 Supabase 錯誤，請稍後再試。');
    }
  };

  const handleAdminLogout = async () => {
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin.auth.signOut({ scope: 'local' });
      if (error) {
        console.error('管理後台登出失敗：', error);
        return;
      }
    }
    setIsAdminLoggedIn(false);
    setShowAdminModal(false);
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
  };

  const handlePortalLogout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Portal 登出失敗：', error);
        return;
      }
    }
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin.auth.signOut({ scope: 'local' });
      if (error) {
        console.error('管理後台登出失敗：', error);
        return;
      }
    }
    setSession(null);
    setIsAdminLoggedIn(false);
    setShowAdminModal(false);
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
  };

  const toggleToolStatus = async (toolId) => {
    const nextStatus = !offlineTools[toolId];
    
    // 1. 更新前端 UI 與本地 localStorage
    setOfflineTools(prev => {
      const updated = { ...prev, [toolId]: nextStatus };
      localStorage.setItem('pp00_offline_tools', JSON.stringify(updated));
      return updated;
    });

    // 2. 如果有 Supabase，同步寫入雲端資料表
    if (supabaseAdmin) {
      try {
        // 使用 upsert 取代 update：若 tool_statuses 尚無此 id 資料列，自動 insert
        const { error } = await supabaseAdmin
          .from('tool_statuses')
          .upsert({ id: toolId, is_offline: nextStatus }, { onConflict: 'id' });
        
        if (error) {
          alert('同步至 Supabase 失敗（可能是權限不足）：' + error.message);
          // 復原本地狀態
          setOfflineTools(prev => {
            const restored = { ...prev, [toolId]: !nextStatus };
            localStorage.setItem('pp00_offline_tools', JSON.stringify(restored));
            return restored;
          });
        }
      } catch (err) {
        console.error('寫入 Supabase 失敗，使用本地存儲：', err);
      }
    }
  };

  const closeAdminModal = () => {
    setShowAdminModal(false);
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
  };

  // 動態滑鼠發光特效
  useEffect(() => {
    const handleMouseMove = (e) => {
      const cards = document.querySelectorAll('.bento-card');
      cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const glow = card.querySelector('.card-glow');
        if (glow) {
          glow.style.left = `${x}px`;
          glow.style.top = `${y}px`;
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Escape 鍵僅關閉 iframe overlay；管理後台由 X 或安全登出關閉
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activeTool) {
          setActiveTool(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTool]);

  // 實際工具配置資料
  const tools = [
    {
      id: 'tto-analysis',
      title: 'NOR Flash Rawdata/TTO 分析平台',
      badge: 'Active',
      desc: "分析 CP 測試時間，找出耗時異常的晶粒。",
      gradient: 'var(--grad-cyan-blue)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:3002',
      localPath: './tool/TTO_Agent/rawdata_analysis/index.html',
      ghPagesUrl: './tool/TTO_Agent/rawdata_analysis/index.html',
      status: 'active',
      details: ["依站點與落針順序查看耗時熱圖","用關鍵字追查異常測試紀錄"]
    },
    {
      id: 'jb-booking',
      title: 'PP00 竹北借機系統',
      badge: 'Active',
      desc: "查詢竹北四樓實驗室的機台空檔並預約。",
      gradient: 'var(--grad-purple-pink)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:3003',
      localPath: './tool/JB_booking/index.html',
      ghPagesUrl: './tool/JB_booking/index.html',
      status: 'active',
      details: ["從平面圖或卡片選擇機台與時段","將每月預約統計匯出為 CSV 檔"]
    },
    {
      id: 'dl-to-excel',
      title: 'NOR Flash CP Datalog-to-Excel 轉換器',
      badge: 'Active',
      desc: "將多份 CP 測試紀錄轉成 Excel 報表。",
      gradient: 'var(--grad-emerald-cyan)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:3005',
      localPath: './tool/DL_to_Excel/index.html',
      ghPagesUrl: './tool/DL_to_Excel/index.html',
      status: 'active',
      details: ["勾選要匯出的測試資料欄位","合併成一份報表或分檔打包下載"]
    },
    {
      id: 'cz-dataset',
      title: 'NOR Flash FT 特性系統分析工具',
      badge: 'Active',
      desc: "依電性規格判定各項 FT 測試是否通過。",
      gradient: 'var(--grad-emerald-cyan)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:3000',
      localPath: './tool/CZ_dataset/index.html',
      ghPagesUrl: './tool/CZ_dataset/index.html',
      status: 'active',
      details: ["標出超出規格及接近上下限的測項","調整規格後立即重新判定結果"]
    },
    {
      id: 'dl-analysis',
      title: 'NOR Flash CP DL log 分析工具',
      badge: 'Active',
      desc: "在晶圓圖上找出 CP 電性異常的晶粒。",
      gradient: 'var(--grad-amber-pink)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:5173',
      localPath: './tool/CP_DL_Analysis/index.html',
      ghPagesUrl: './tool/CP_DL_Analysis/index.html',
      status: 'active',
      details: ["自選參數繪製直方圖或關聯圖","框選資料並同步標示晶粒位置"]
    },
    {
      id: 'yield-summary',
      title: 'VSC CP/FT Yield Auto Summary',
      badge: 'Active',
      desc: "按批號或站點彙整 CP 與 FT 良率。",
      gradient: 'var(--grad-purple-pink)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:3006',
      localPath: './tool/Yield_Summary/index.html',
      ghPagesUrl: './tool/Yield_Summary/index.html',
      status: 'active',
      details: ["按日期範圍查詢各批測試結果","查看 CP 前五大失敗測項與柏拉圖"]
    },
    {
      id: 'cp-mss-converter',
      title: 'NOR Flash CP MSS 工具',
      badge: 'Active',
      desc: "將測試端的 CP MSS 轉成產品端格式。",
      gradient: 'var(--grad-cyan-blue)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:5174',
      localPath: './tool/CP_MSS/index.html',
      ghPagesUrl: './tool/CP_MSS/index.html',
      status: 'active',
      details: ["自動拆分合併儲存格並解析註解","比對新舊版本的測試項目差異"]
    },
    {
      id: 'dongle-summary',
      title: 'Dongle Auto Summary/Generator',
      badge: 'Active',
      desc: "設定 Dongle 循環測試並彙整紀錄。",
      gradient: 'var(--grad-purple-pink)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:5173',
      localPath: './tool/AutoDongle/index.html',
      ghPagesUrl: './tool/AutoDongle/index.html',
      status: 'active',
      details: ["匯出寫入與抹除測試設定檔","收集多台裝置的紀錄並產生報表"]
    },
    {
      id: 'writer',
      title: 'WRITER 網頁版終端機',
      badge: 'Active',
      desc: "在瀏覽器操作 LP56 WRITER。",
      gradient: 'var(--grad-emerald-cyan)',
      gridClass: 'col-4',
      devUrl: './tool/web_terminal/index.html',
      localPath: './tool/web_terminal/index.html',
      ghPagesUrl: './tool/web_terminal/index.html',
      status: 'active',
      details: ["錄製按鍵流程並指定重播次數","凍結目前輸出，與即時紀錄比對"]
    },
    {
      id: 'eng_report',
      title: '工程實驗報告產生器',
      badge: '',
      desc: "套用報告範本，彙整工程實驗結果。",
      gradient: 'var(--grad-emerald-cyan)',
      gridClass: 'col-4',
      devUrl: './tool/Eng_AutoReport/index.html',
      localPath: './tool/Eng_AutoReport/index.html',
      ghPagesUrl: './tool/Eng_AutoReport/index.html',
      status: 'active',
      details: ["整合 CP 良率、CZ 特性與產品規格","依製程條件繪製良率與損失圖表"]
    },
    {
      id: 'te_tto',
      title: 'T5830 測試程式優化分析',
      badge: 'Active',
      desc: "統計 T5830 各測項的次數與耗時。",
      gradient: 'var(--grad-emerald-cyan)',
      gridClass: 'col-4',
      devUrl: 'http://localhost:5173/',
      localPath: './tool/T5830_TTO/dist/index.html',
      ghPagesUrl: './tool/T5830_TTO/dist/index.html',
      status: 'active',
      details: ["可分析首次落針或所有落針的資料","載入報表，依產品檢視分析結果"]
    },
    {
      id: 'datasheet-diff',
      title: 'NOR Flash Datasheet 規格比對工具',
      badge: 'Active',
      desc: "將 PDF 電性規格表轉成 Excel。",
      gradient: 'var(--grad-amber-pink)',
      gridClass: 'col-4',
      devUrl: 'http://127.0.0.1:5173/',
      localPath: './tool/Datasheet_to_Excel/index.html',
      ghPagesUrl: './tool/Datasheet_to_Excel/index.html',
      status: 'active',
      details: ["指定頁碼或自動偵測規格表位置","比對兩版規格的增刪與數值變化"]
    }
  ];

  // 更新日誌
  const changelog = [
    { version: 'v2.0.14', date: '2026-12-29', text: '🐛 FT 特性系統修正：VCC*0.15 這類公式規格，現在依各電壓自動算出 Max／Min！📏 mV 項目維持 mV，不再亂換算。', isNew: true },
    { version: 'v2.0.13', date: '2026-12-23', text: '📊 FT 特性分析圖表新增「匯出 PNG（1×4）」：篩選後的圖卡每四張拼成一張白底高清圖，一鍵下載，報告直接貼，免逐張截圖！', isNew: true },
    { version: 'v2.0.12', date: '2026-12-08', text: '📑 Datasheet 規格比對新增「忽略產品名稱比對」：型號不同、規格相同的兩份規格書也能直接對齊，差異一眼看清，不再滿屏新增／移除！', isNew: true },
    { version: 'v2.0.11', date: '2026-12-01', text: '🧹 AutoDongle 產生器瘦身：移除 Suspend-Resume 選項，專注純淨的 Program／Erase 設定，介面更直覺！一鍵自動收 Log 照舊好用。', isNew: true },
    { version: 'v2.0.10', date: '2026-11-26', text: '🚀 AutoDongle 升級：Auto Loader 一鍵讓 Hub 所有板子自動輸出 Log，免逐顆長按並看完成數！🧩 產生器新增 Alpha_SusRes_1ms 一鍵設定。', isNew: true },
    { version: 'v2.0.9', date: '2026-11-21', text: '📊 Yield Summary（CP）升級：新增站點全選／全不選、預設今日結束日、Yield 與 Top 5 Fail 摘要，點選 LOT／STEP 即彈出柏拉圖！🛠️ 修正 Portal 狀態燈顯示。', isNew: true },
    { version: 'v2.0.8', date: '2026-11-18', text: '🔒 Yield Summary 安全升級：連線金鑰改為登入 Portal 後自動取得，請先登入再開啟工具。📥 proxy.bat／proxy.py 恢復從網頁直接下載！', isNew: true },
    { version: 'v2.0.7', date: '2026-11-05', text: '📑 新工具上架：NOR Flash Datasheet 規格比對工具！丟入新舊版規格書，AC/DC、指令自動整理成 Excel，數值和文字改了哪裡一目了然，PDF 不上傳更安心。', isNew: true },
    { version: 'v2.0.6', date: '2026-11-04', text: '🎯 FT 特性系統新增問題熱圖，哪個項目、哪個條件出問題一眼看穿！Charts／表格問題優先排序，寬表格圖表也有清楚捲軸與固定表頭。', isNew: true },
    { version: 'v2.0.5', date: '2026-10-22', text: '🔄 NOR Flash FT 特性系統新增新舊版別比對：載入舊版報告、自訂差異 % 門檻，即可揪出「雖符合規格但改版落差過大」的風險項目，並可匯出 Excel！', isNew: true },
    { version: 'v2.0.4', date: '2026-10-22', text: 'NOR Flash CP MSS 支援新舊版本MSS差異比對功能', isNew: true },
    { version: 'v2.0.3', date: '2026-10-21', text: '⚡ CP DL Log 分析工具：介面更新、效能優化。🧩 更新Dongle自動化平台：Dongle Auto Summary/Generator，支援產生建立Dongle測試程式。', isNew: true },
    { version: 'v2.0.2', date: '2026-09-09', text: '🛠️ NOR Flash Rawdata/TTO 分析平台：修正上傳壓縮檔解析模式，新增支援上傳多個 .TXT 檔案功能。', isNew: true },
    { version: 'v2.0.1', date: '2026-09-04', text: '🔒 增加入口網站需輸入帳號密碼登入限制。', isNew: true },
    { version: 'v2.0.0', date: '2026-09-01', text: '🆕 NOR Flash FT 特性系統新增 DATASHEET SPEC 分頁，可即時調整 Min／Typ／Max 規格並同步分析結果。', isNew: true },
    { version: 'v1.9.5', date: '2026-08-12', text: 'NOR Flash FT 特性系統分析工具修正：修正統計總覽捲軸、重設變更後圖表消失，以及規格調整後 Judge 顯示不更新問題。', isNew: true },
    { version: 'v1.9.4', date: '2026-08-06', text: '📂 TTO 分析：現在直接選擇包含各產品 .TGZ 的根目錄即可分析，免手動解壓 TAR 與 RAWDATA。', isNew: true },
    { version: 'v1.9.3', date: '2026-08-04', text: '🆕 新增 PP00 Knowledge Agent 機台知識庫，收錄 Keysight X-Series 與 EXR-Series 使用者操作手冊。', isNew: true },
    { version: 'v1.9.2', date: '2026-07-31', text: '🚀 DL to Excel：支援多檔批次匯出下載，降低大檔匯出記憶體不足風險；新增欄位「框選模式」，可快速圈選要匯出的參數。', isNew: true },
    { version: 'v1.9.1', date: '2026-07-28', text: '🛠️ Yield Summary：第一次執行 proxy.bat 會自動檢查 Python，未安裝時可自動安裝，免手動找安裝檔。', isNew: false },
    { version: 'v1.9.0', date: '2026-07-27', text: '🆕 新增「T5830 測試程式優化分析」工具，支援解析 T5830 RAWDATA (.TGZ)，自動產生測試時間/次數跨產品 Dashboard。', isNew: false },
    { version: 'v1.8.0', date: '2026-07-17', text: '🐛 Yield Summary：更新 proxy.bat 與 proxy.py，提升資料連線穩定性。', isNew: false },
    { version: 'v1.7.0', date: '2026-07-07', text: '🔒 上傳受 IRM 保護的 Excel 時，各工具現在會彈出說明視窗附圖教你解鎖，不再只顯示一串看不懂的錯誤碼！', isNew: false },
    { version: 'v1.6.0', date: '2026-06-29', text: '整合 WRITER 按鍵錄製精靈（Web Terminal），支援 LP56 燒錄控制、CH340 自動連線、時序錄製與回放功能。', isNew: false },
    { version: 'v1.5.0', date: '2026-06-22', text: '新增 PP00 Knownledge Agent 內部知識型 Agent（因安全性限制改為外部網址新分頁啟動）。', isNew: false },
    { version: 'v1.4.0', date: '2026-06-15', text: '新增 CP MSS 轉換工具、Dongle Auto Summary、WRITER按鍵錄製精靈 等待開發離線入口卡片。', isNew: false },
    { version: 'v1.3.0', date: '2026-06-15', text: '新增 CP Datalog-to-Excel 轉換器入口卡片。', isNew: false },
    { version: 'v1.2.0', date: '2026-06-09', text: '依據實際工具需求重構排版。整合 TTO 分析、JB Lab 借機系統、CZ 特性分析與待開發 DL 工具入口。', isNew: false },
    { version: 'v1.1.0', date: '2026-05-20', text: '完成 JB Lab 借機系統之平面圖大框架模式與機台校準優化。', isNew: false },
    { version: 'v1.0.0', date: '2026-04-17', text: 'PP00 Tool Portal 基礎架構部署，套用 MIT 授權與版權聲明。', isNew: false }
  ];
  // 偵測網址參數，支援特定工具直接全螢幕加載並抹除網址參數，維持網址乾淨（包含安全防護）
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toolId = params.get('tool');
    if (toolId) {
      const tool = tools.find(t => t.id === toolId);
      if (tool) {
        const isOffline = offlineTools[tool.id];
        const isPending = tool.status === 'pending';
        
        if (isOffline) {
          alert('該平台已暫時關閉，無法載入！');
        } else if (isPending) {
          alert('該平台仍在開發中，尚未開放！');
        } else {
          setActiveTool(tool);
        }
        
        // 清除 query 參數，將網址列重寫回乾淨的 Portal 主網域 (相容 file:// 與 http://)
        const cleanUrl = window.location.pathname;
        window.history.replaceState(null, '', cleanUrl);
      }
    }
  }, [tools, offlineTools]);

  // 雙重防呆：當前開啟的工具一旦被設為 offline 或是 pending，立刻強制關閉
  useEffect(() => {
    if (activeTool) {
      const isOffline = offlineTools[activeTool.id];
      const isPending = activeTool.status === 'pending';
      if (isOffline || isPending) {
        setActiveTool(null);
        alert('該平台已被管理員關閉或尚未開放！');
      }
    }
  }, [offlineTools, activeTool]);

  if (!authReady) {
    return <LoginView checkingSession />;
  }

  if (!session) {
    return <LoginView />;
  }

  return (
    <div className="app-container">
      {/* 標頭 Header */}
      <header className="portal-header">
        <div className="brand-section">
          <img src="./logo.png" alt="PP00 Tool Portal Logo" className="brand-logo" />
          <div className="brand-info">
            <h1>PP00 Tool Portal</h1>
            <p>PP00 NOR FLASH 應用程式入口網站系統</p>
          </div>
        </div>
        <div className="header-actions">
          {(() => {
            const offlineCount = tools.filter((tool) => Boolean(offlineTools[tool.id])).length;
            const isAllOnline = offlineCount === 0;
            return (
              <div className="system-status" style={!isAllOnline ? {
                background: 'rgba(245, 158, 11, 0.1)',
                borderColor: 'rgba(245, 158, 11, 0.2)',
                color: 'var(--accent-amber)'
              } : undefined}>
                <span className="status-dot" style={!isAllOnline ? {
                  backgroundColor: 'var(--accent-amber)',
                  boxShadow: '0 0 8px var(--accent-amber)'
                } : undefined}></span>
                <span>{isAllOnline ? 'SYSTEM ACTIVE - ALL PORTALS ONLINE' : `SYSTEM ACTIVE - ${offlineCount} PORTAL(S) OFFLINE`}</span>
              </div>
            );
          })()}
          <button type="button" className="header-logout-btn" onClick={handlePortalLogout}>
            <LogOut size={14} />
            <span>登出</span>
          </button>
        </div>
      </header>

      {/* Bento Grid 內容區 */}
      <main className="bento-grid">
        
        {/* 英雄展示區 */}
        <section className="bento-card col-8 hero-card">
          <div className="card-glow"></div>
          <div className="hero-content">
            <span className="hero-tag">ENGINEERING WORKSPACE</span>
            <h2 className="hero-title">PP00 數位化分析工具入口網站</h2>
            <p className="hero-desc">
              歡迎使用 PP00 Tool Portal。此平台收納了晶片特性驗證、NOR Flash 測試資料分析、測試機台預約管理等專用工具，為研發與專案控制提供直覺且安全的交互界面。
            </p>
          </div>
          <WaferVisual />
        </section>

        {/* 更新日誌 */}
        <section className="bento-card col-4 changelog-card">
          <div className="card-glow"></div>
          <div>
            <div className="changelog-header">
              <h3 className="changelog-title">
                <Layers size={18} aria-hidden="true" />
                更新日誌
              </h3>
              <span className="tool-badge">Changelog</span>
            </div>
            <div className="changelog-list" tabIndex={0} aria-label="更新日誌，可捲動閱讀所有版本">
              {changelog.map((item, idx) => (
                <div key={item.version} className={`changelog-item ${idx === 0 ? 'new changelog-latest' : ''}`}>
                  <div className="changelog-meta">
                    <span className="changelog-version">{item.version}</span>
                    <span className="changelog-date">{item.date}</span>
                  </div>
                  <p className="changelog-text">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="applications-heading col-12"><h2>應用程式</h2><span>ENGINEERING APPLICATIONS</span></div>

        {/* 動態渲染工具卡片 */}
        {tools.map((tool) => {
          const isPending = tool.status === 'pending';
          const isOffline = offlineTools[tool.id];
          const launchTool = () => {
            const url = getToolUrl(tool);
            void recordToolClick(supabase, tool.id);
            if (tool.openExternal) {
              window.open(url, '_blank');
            } else {
              setActiveTool(tool);
              setIframeKey(prev => prev + 1);
            }
          };

          return (
            <section key={tool.id} className={`bento-card tool-card ${tool.gridClass} ${isOffline ? 'tool-offline' : ''}`}>
              <div className="card-glow"></div>
              <ToolGuide tool={tool} onLaunch={isOffline || isPending ? null : launchTool} />
              <div>
                <div className="tool-icon-wrapper"><ToolIcon id={tool.id} /></div>
                <div className="tool-info">
                  <h3 className="tool-title">
                    {tool.title}
                    <span className="tool-badge" style={{ 
                      background: isOffline ? 'rgba(236, 72, 153, 0.1)' : (isPending ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)'),
                      color: isOffline ? 'var(--accent-pink)' : (isPending ? 'var(--accent-amber)' : 'var(--accent-emerald)')
                    }}>{isOffline ? 'Offline' : tool.badge}</span>
                  </h3>
                  <p className="tool-desc" style={{ marginBottom: '14px' }}>{tool.desc}</p>
                  
                  {/* 功能特點列表 */}
                  <ul style={{ 
                    listStyle: 'none', 
                    fontSize: '0.95rem', 
                    color: 'var(--text-secondary)',
                    paddingLeft: '0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    {tool.details.map((detail, dIdx) => (
                      <li key={dIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: isOffline ? 'var(--accent-pink)' : (isPending ? 'var(--accent-amber)' : 'var(--accent-blue)'), marginTop: '2px' }}>•</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div style={{ marginTop: '20px' }}>
                {isOffline ? (
                  <div className="tool-action-btn offline-disabled" style={{ cursor: 'not-allowed' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Lock size={14} />
                      平台已暫時關閉
                    </span>
                  </div>
                ) : isPending ? (
                  <div className="tool-action-btn" style={{ cursor: 'not-allowed', opacity: 0.6 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Lock size={14} />
                      待開發規劃中
                    </span>
                  </div>
                ) : (
                  <button 
                    onClick={launchTool}
                    className="tool-action-btn"
                    style={{ width: '100%', cursor: 'pointer' }}
                  >
                    <span>{tool.openExternal ? '在新分頁啟動' : '啟動應用程式'}</span>
                    <ExternalLink size={14} />
                  </button>
                )}
              </div>
            </section>
          );
        })}

        {/* 作者卡片 (Col-12 - 獨立橫幅) */}
        <section className="bento-card col-12 profile-card-horizontal">
          <div className="card-glow"></div>
          <div className="profile-horizontal-layout">
            {/* 左側：個人資訊 */}
            <div className="profile-left-panel">
              <div className="profile-header">
                <div className="profile-avatar">YP</div>
                <div className="profile-info">
                  <h3>Desmond Lyu</h3>
                  <p>PP32 YPLu</p>
                </div>
              </div>
              <p className="profile-bio" style={{ margin: '12px 0 0 0' }}>
                A guy who got into vibe coding just out of pure interest.
              </p>
            </div>
            
            {/* 右側：聯絡、標籤與後台 */}
            <div className="profile-right-panel">
              <div className="profile-links-badges">
                <div className="profile-links-container">
                  <a href="mailto:yplu@winbond.com" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', textDecoration: 'none', fontSize: '0.8rem' }}>
                    <Mail size={14} />
                    <span>yplu@winbond.com</span>
                  </a>
                  <a href="https://github.com/desmondlyu" target="_blank" rel="noopener noreferrer" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.8rem' }}>
                    <Github size={14} />
                    <span>github.com/desmondlyu</span>
                  </a>
                </div>
              </div>
              <div className="profile-admin-action" style={{ display: 'flex', alignItems: 'center' }}>
                <button className="admin-trigger-btn" onClick={() => setShowAdminModal(true)} style={{ margin: '0' }}>
                  <Settings size={14} />
                  <span>系統管理後台</span>
                </button>
              </div>
            </div>
          </div>
        </section>

      </main>

      <a
        className="pp00-agent-floating-link"
        href={PP00_AGENT_FLOATING_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="開啟 PP00 Agent"
      >
        <img
          src="./pp00_agent.png"
          alt="PP00 Agent"
          className="pp00-agent-floating-image"
        />
      </a>

      {/* 頁尾 Footer 與版權宣告 */}
      <footer className="portal-footer">
        <div className="footer-left">
          <p>© 2026 <span className="footer-author">PP32 YPLu (Desmond Lyu)</span>. All rights reserved.</p>
        </div>
        <div className="footer-right">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={14} />
            <span>Licence: MIT</span>
          </div>
          <span>|</span>
          <span style={{ color: 'var(--text-muted)' }}>Version 1.5.0</span>
        </div>
      </footer>

      {/* 系統管理後台 Modal */}
      {showAdminModal && (
        <div className="admin-modal-overlay">
          <div className={`admin-modal ${isAdminLoggedIn ? 'admin-modal-authenticated' : ''}`} role="dialog" aria-labelledby="admin-heading" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>
                <Lock size={18} color="var(--accent-cyan)" />
                <span id="admin-heading">系統管理後台</span>
              </h3>
              <button className="admin-close-btn" aria-label="關閉系統管理後台" onClick={closeAdminModal}>
                <X size={18} />
              </button>
            </div>

            {!isAdminLoggedIn ? (
              <form onSubmit={handleLogin}>
                <div className="admin-intro"><span>ADMINISTRATION</span><h4>管理員登入</h4><p>登入後可管理各應用程式的開放狀態。</p></div>
                <div className="admin-form-group">
                  <label htmlFor="admin-account">管理員帳號 Email</label>
                  <input 
                    id="admin-account"
                    type="email"
                    className="admin-input" 
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    autoComplete="username"
                    required 
                    placeholder="請輸入管理員 Email"
                  />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-password">管理員密碼</label>
                  <input 
                    id="admin-password"
                    type="password" 
                    className="admin-input" 
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required 
                    placeholder="請輸入密碼"
                  />
                </div>
                {adminError && (
                  <div className="admin-error-msg" role="alert">
                    <AlertCircle size={14} />
                    <span>{adminError}</span>
                  </div>
                )}
                <button type="submit" className="admin-submit-btn">驗證登入</button>
              </form>
            ) : (
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--accent-emerald)', marginBottom: '20px', fontWeight: '500' }}>
                  ✓ 管理員身份已驗證
                </div>
                <div className="admin-view-switch" role="group" aria-label="管理功能">
                  <button type="button" aria-pressed={adminView === 'access'} onClick={() => setAdminView('access')}>應用程式開關</button>
                  <button type="button" aria-pressed={adminView === 'usage'} onClick={() => setAdminView('usage')}>使用統計</button>
                </div>
                {adminView === 'usage' ? <UsageDashboard tools={tools} /> : <>
                <div className="admin-list-heading"><h4>應用程式存取管理</h4><span>開放狀態</span></div>
                <div className="admin-tool-list" tabIndex={0} aria-label="應用程式狀態清單">
                  {tools.map(tool => (
                    <div key={tool.id} className="admin-tool-item">
                      <ToolIcon id={tool.id} />
                      <div className="admin-tool-copy">
                        <span className="admin-tool-name">{tool.title}</span>
                        <div className="admin-tool-status-label">
                          狀態：{offlineTools[tool.id] ? (
                            <span style={{ color: 'var(--accent-pink)' }}>Offline (已關閉)</span>
                          ) : (
                            <span style={{ color: 'var(--accent-emerald)' }}>Active (正常)</span>
                          )}
                        </div>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox"
                          aria-label={`${tool.title} 開放狀態`}
                          checked={!offlineTools[tool.id]} 
                          onChange={() => toggleToolStatus(tool.id)}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                  ))}
                </div>
                </>}
                <button 
                  className="admin-logout-btn" 
                  onClick={handleAdminLogout}
                >
                  安全登出
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Iframe Overlay */}
      {activeTool && (
        <div className="portal-iframe-overlay">
          <div className="portal-iframe-header">
            <div className="portal-iframe-title">
              <ToolIcon id={activeTool.id} />
              <span>{activeTool.title}</span>
            </div>
            <div className="portal-iframe-actions">
              <button 
                className="portal-iframe-btn" 
                onClick={() => setIframeKey(prev => prev + 1)} 
                title="重新整理"
              >
                <RotateCw size={16} />
              </button>
              <a 
                className="portal-iframe-btn" 
                href={`./?tool=${activeTool.id}`} 
                target="_blank" 
                rel="noopener noreferrer"
                title="在新視窗開啟"
              >
                <ExternalLink size={16} />
              </a>
              <button 
                className="portal-iframe-btn portal-iframe-close" 
                onClick={() => setActiveTool(null)} 
                title="返回首頁"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div className="portal-iframe-container">
            <iframe 
              key={iframeKey}
              src={getToolUrl(activeTool)} 
              className="portal-iframe" 
              title={activeTool.title}
              allow="serial *; clipboard-write *"
            />
          </div>
        </div>
      )}
    </div>
  );
}
