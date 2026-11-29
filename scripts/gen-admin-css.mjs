import fs from 'node:fs';
const html = fs.readFileSync('docs-reference/admin-reference.html', 'utf8');
const i = html.indexOf('<style>') + 7;
const j = html.indexOf('</style>');
const css = html.slice(i, j).trim();
const extra = `

.drop.over{border-color:var(--ink);background:var(--tint);color:var(--ink)}
.drop input{display:none}
.seg button .dot{display:none}
.seg button.dirty .dot{display:inline-block}
.err{color:var(--danger);font-size:14px;margin-top:8px}
.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(20px);background:var(--ink);color:#fff;padding:14px 22px;font-size:15px;opacity:0;transition:.3s;pointer-events:none;z-index:50;max-width:90vw}
.toast.on{opacity:1;transform:translateX(-50%)}
body.has-savebar .toast.on{bottom:calc(28px + env(safe-area-inset-bottom,0px))}
@media(max-width:900px){body.has-savebar .toast.on{bottom:120px}}
.adm-confirm{border:1px solid var(--rule);padding:24px;max-width:420px;background:var(--surface);color:var(--text)}
.adm-confirm::backdrop{background:rgba(20,35,70,.35)}
.adm-confirm-title{font-weight:500;font-size:18px;margin:0 0 12px}
.adm-confirm-body{margin:0 0 24px;color:var(--soft);font-size:15px;line-height:1.5}
.adm-confirm-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}
@media(max-width:600px){.adm-confirm{width:calc(100% - 32px);max-width:none}.adm-confirm-actions{flex-direction:column-reverse}.adm-confirm-actions .btn{width:100%;min-height:48px}}
.empty{padding:40px 24px;color:var(--soft);text-align:center}
.iconbtn:disabled{opacity:.45;cursor:not-allowed;pointer-events:none}
.iconbtn:disabled:hover{background:transparent;color:var(--soft)}
.spinner{font-size:14px;color:var(--soft);margin-left:8px}
.wrap.narrow,.narrow{max-width:520px;margin-left:auto;margin-right:auto}
`;
fs.writeFileSync('src/styles/admin.css', css + extra);