import React, { useRef } from 'react';
import ToolIcon from './ToolIcon';
import guides from './toolGuides';
import './toolGuide.css';

export default function ToolGuide({ tool, onLaunch }) {
  const dialog = useRef(null);
  const guide = guides[tool.id];
  if (!guide) return null;
  const [intro, ...steps] = guide;
  const heading = 'guide-' + tool.id;

  return (
    <>
      <button type="button" className="guide-button" title="查看功能說明"
        aria-label={'功能說明 · ' + tool.title} aria-haspopup="dialog"
        onClick={() => {
          dialog.current.showModal();
          dialog.current.scrollTop = 0;
        }}>
        <span aria-hidden="true">?</span>
      </button>
      <dialog ref={dialog} className="tool-guide" aria-labelledby={heading}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}>
        <div className="sheet">
          <header className="sheet-header">
            <div><small>功能說明</small><h2 id={heading}>{tool.title}</h2></div>
            <button type="button" className="close" aria-label="關閉"
              onClick={() => dialog.current.close()}>×</button>
          </header>
          <div className="guide">
            <div className="guide-intro"><ToolIcon id={tool.id} /><p>{intro}</p></div>
            {steps.map((step, i) => (
              <section key={i}>
                <h3>{['開始使用', '操作與結果', '使用提醒'][i]}</h3>
                <p>{step}</p>
              </section>
            ))}
            <div className="jump">
              <button type="button" className="header-logout-btn"
                onClick={() => dialog.current.close()}>返回卡片</button>
              {onLaunch ? (
                <button type="button" className="header-logout-btn"
                  onClick={() => { dialog.current.close(); onLaunch(); }}>
                  {tool.openExternal ? '在新分頁啟動' : '啟動應用程式'}
                </button>
              ) : <span>{tool.status === 'pending' ? '待開發規劃中' : '目前暫停開放'}</span>}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
