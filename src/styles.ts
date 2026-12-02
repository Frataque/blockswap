/** Feuille de style de la pastille et du menu (aucune dépendance à Tailwind ni au thème du site). */
export const CSS = `
.bsw-root{position:fixed;z-index:2147483000;width:44px;height:44px;font:13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#000;--bsw-accent:#2f5bea;text-align:left}
.bsw-root *{box-sizing:border-box}
.bsw-root button{font-family:inherit}
.bsw-fab{position:relative;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.3),0 0 0 1px rgba(255,255,255,.2);user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
.bsw-fab[data-locked="true"]{cursor:pointer}
.bsw-fab[data-dragging="true"]{cursor:grabbing}
.bsw-fab svg{width:20px;height:20px}
.bsw-count{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:var(--bsw-accent);color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center}
.bsw-lock{position:absolute;bottom:-4px;left:-4px;width:20px;height:20px;border-radius:50%;background:#fff;color:rgba(0,0,0,.6);box-shadow:0 0 0 2px #fff;display:flex;align-items:center;justify-content:center}
.bsw-lock[data-locked="true"]{background:#fbbf24;color:#000}
.bsw-lock svg{width:12px;height:12px}
.bsw-panel{position:absolute;width:22rem;max-width:calc(100vw - 2rem);display:flex;flex-direction:column;overflow:hidden;border-radius:16px;background:#fff;box-shadow:0 25px 50px -12px rgba(0,0,0,.3),0 0 0 1px rgba(0,0,0,.1)}
.bsw-panel[data-up="true"]{bottom:100%;margin-bottom:12px}
.bsw-panel[data-up="false"]{top:100%;margin-top:12px}
.bsw-panel[data-right="true"]{right:0}
.bsw-panel[data-right="false"]{left:0}
.bsw-head{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(0,0,0,.1)}
.bsw-title{margin:0;font-size:14px;font-weight:700}
.bsw-sub{margin:0;font-size:12px;color:rgba(0,0,0,.5)}
.bsw-close{width:32px;height:32px;padding:0;border:0;border-radius:50%;background:none;color:rgba(0,0,0,.6);font-size:18px;cursor:pointer}
.bsw-close:hover{background:rgba(0,0,0,.05);color:#000}
.bsw-empty{margin:0;padding:24px 16px;color:rgba(0,0,0,.6)}
.bsw-all{padding:12px 16px 0}
.bsw-seg{display:grid;gap:4px;padding:4px;border-radius:8px;background:rgba(0,0,0,.05)}
.bsw-seg>*{height:32px;margin:0;padding:0 6px;border:0;border-radius:6px;background:none;color:rgba(0,0,0,.6);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer}
.bsw-seg>*:hover{color:#000}
.bsw-seg>[data-on="true"]{background:#fff;color:#000;box-shadow:0 1px 2px rgba(0,0,0,.1),0 0 0 1px rgba(0,0,0,.1)}
.bsw-seg>label:has(:focus-visible){outline:2px solid var(--bsw-accent)}
.bsw-list{list-style:none;margin:0;padding:12px 8px;display:flex;flex-direction:column;gap:4px;overflow-y:auto}
.bsw-item{border-radius:12px;padding:8px}
.bsw-item:hover{background:rgba(0,0,0,.03)}
.bsw-item-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.bsw-item-name{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:700}
.bsw-dot{width:6px;height:6px;border-radius:50%;background:var(--bsw-accent)}
.bsw-link{flex-shrink:0;padding:0;border:0;background:none;color:rgba(0,0,0,.5);font-size:12px;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.bsw-link:hover{color:var(--bsw-accent)}
.bsw-desc{margin:8px 0 0;padding:0 4px;font-size:12px;line-height:1.35;color:rgba(0,0,0,.6)}
.bsw-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-top:1px solid rgba(0,0,0,.1);background:rgba(0,0,0,.02);color:rgba(0,0,0,.5);font-size:12px}
.bsw-foot kbd{margin:0 2px 0 0;padding:2px 6px;border-radius:4px;background:rgba(0,0,0,.05);font:inherit}
.bsw-foot kbd:not(:first-child){margin-left:8px}
.bsw-reset{padding:0;border:0;background:none;color:rgba(0,0,0,.7);font-size:12px;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.bsw-reset:hover{color:var(--bsw-accent)}
.bsw-reset:disabled{opacity:.4;text-decoration:none;cursor:default}
.bsw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;
