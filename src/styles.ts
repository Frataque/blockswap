/** Feuille de style de la pastille et du menu (aucune dépendance à Tailwind ni au thème du site). */
export const CSS = `
.bsw-root{pointer-events:auto!important;position:fixed;z-index:2147483000;width:44px;height:44px;font:13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#000;--bsw-accent:#2f5bea;text-align:left}
.bsw-root *{box-sizing:border-box}
.bsw-root button{font-family:inherit}
.bsw-fab{position:relative;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.3),0 0 0 1px rgba(255,255,255,.2);user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
.bsw-fab[data-locked="true"]{cursor:pointer}
.bsw-fab[data-dragging="true"]{cursor:grabbing}
.bsw-fab svg{width:20px;height:20px;overflow:visible}
@keyframes bsw-layer-top{0%{transform:translateY(0)}30%{transform:translateY(-3.2px)}58%{transform:translateY(.9px)}78%{transform:translateY(-.5px)}100%{transform:translateY(0)}}
@keyframes bsw-layer-bottom{0%{transform:translateY(0)}30%{transform:translateY(3.2px)}58%{transform:translateY(-.9px)}78%{transform:translateY(.5px)}100%{transform:translateY(0)}}
.bsw-fab:hover:not([data-dragging="true"]) .bsw-layer-top{animation:bsw-layer-top .7s ease-out}
.bsw-fab:hover:not([data-dragging="true"]) .bsw-layer-bottom{animation:bsw-layer-bottom .7s ease-out}
@media (prefers-reduced-motion:reduce){.bsw-fab .bsw-layer-top,.bsw-fab .bsw-layer-bottom{animation:none!important}}
.bsw-lock{position:absolute;bottom:-4px;left:-4px;width:20px;height:20px;border-radius:50%;background:#fff;color:rgba(0,0,0,.6);box-shadow:0 0 0 2px #fff;display:flex;align-items:center;justify-content:center}
.bsw-lock[data-locked="true"]{background:#fbbf24;color:#000}
.bsw-lock svg{width:12px;height:12px}
.bsw-panel{position:absolute;z-index:2;width:22rem;max-width:calc(100vw - 2rem);display:flex;flex-direction:column;overflow:hidden;border-radius:16px;background:#fff;box-shadow:0 25px 50px -12px rgba(0,0,0,.3),0 0 0 1px rgba(0,0,0,.1)}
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
.bsw-all{padding:12px 16px 14px}
.bsw-all-title{display:flex;align-items:center;gap:8px;margin:0 0 6px 4px;font-size:12px;font-weight:700;color:rgba(0,0,0,.5)}
.bsw-pick{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:34px;margin:8px 0 0;padding:0 12px;border:1px dashed rgba(0,0,0,.25);border-radius:8px;background:none;color:rgba(0,0,0,.6);font-size:12px;font-weight:700;cursor:pointer}
.bsw-pick svg{width:14px;height:14px}
.bsw-pick:hover{color:#000;border-color:rgba(0,0,0,.45)}
.bsw-pick[data-on="true"]{border-style:solid;border-color:var(--bsw-accent);background:rgba(47,91,234,.08);color:var(--bsw-accent)}
.bsw-sel{margin:12px 8px 0;padding:10px 12px 12px;border-radius:12px;background:rgba(47,91,234,.06);box-shadow:inset 0 0 0 1px rgba(47,91,234,.35)}
.bsw-sel .bsw-item-head{margin-bottom:4px}
.bsw-sel-kicker{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--bsw-accent)}
.bsw-sel-name{margin:0 0 8px;font-size:14px;font-weight:700}
.bsw-sel-text{font-weight:400;color:rgba(0,0,0,.55)}
.bsw-copy{display:block;margin:10px 0 0;width:100%;height:32px;border:0;border-radius:8px;background:#000;color:#fff;font-size:12px;font-weight:700;cursor:pointer}
.bsw-copy:hover{background:#222}
.bsw-box{position:fixed;pointer-events:none;border-radius:4px;z-index:1}
.bsw-box[data-kind="hover"]{outline:2px dashed var(--bsw-accent);outline-offset:2px;background:rgba(47,91,234,.06)}
.bsw-box[data-kind="selected"]{outline:2px solid var(--bsw-accent);outline-offset:2px}
.bsw-box-tag{position:absolute;left:0;bottom:100%;margin-bottom:5px;padding:1px 6px;border-radius:4px;background:var(--bsw-accent);color:#fff;font-size:11px;font-weight:700;white-space:nowrap}
.bsw-item-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.bsw-link{flex-shrink:0;padding:0;border:0;background:none;color:rgba(0,0,0,.5);font-size:12px;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.bsw-link:hover{color:var(--bsw-accent)}
.bsw-desc{margin:8px 0 0;padding:0 4px;font-size:12px;line-height:1.35;color:rgba(0,0,0,.6)}
.bsw-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-top:1px solid rgba(0,0,0,.1);background:rgba(0,0,0,.02);color:rgba(0,0,0,.5);font-size:12px}
.bsw-foot kbd{margin:0 2px 0 0;padding:2px 6px;border-radius:4px;background:rgba(0,0,0,.05);font:inherit}
.bsw-foot kbd:not(:first-child){margin-left:8px}
.bsw-reset{padding:0;border:0;background:none;color:rgba(0,0,0,.7);font-size:12px;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.bsw-reset:hover{color:var(--bsw-accent)}
.bsw-reset:disabled{opacity:.4;text-decoration:none;cursor:default}
.bsw-select{display:block;width:100%;height:34px;margin:0;padding:0 32px 0 12px;border:0;border-radius:8px;background:rgba(0,0,0,.05) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23000' stroke-opacity='.6' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5'/%3E%3C/svg%3E") no-repeat right 10px center/12px;color:#000;font:inherit;font-size:13px;font-weight:700;appearance:none;-webkit-appearance:none;cursor:pointer}
.bsw-select:hover{background-color:rgba(0,0,0,.08)}
.bsw-select:focus-visible{outline:2px solid var(--bsw-accent)}
.bsw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;
