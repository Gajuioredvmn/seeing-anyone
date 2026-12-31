// 坐在桌子對面的鏡頭：桌緣在畫面一半、人撐滿、桌上放字卡。TY 桌緣、CY 頭、R 身體大小（100 單位＝R）、PY 字卡
export const BL={};
export const RK={gu:1,bo:1,shen:.98,duo:.86,po:.97,san:.86,ba:1,jie:.98,ma:.98,me:.97,all:1};
export function layBattle(L){const f=L.H-L.TOP-L.BOT,k=Math.max(0,Math.min(1,(f-640)/220));Object.assign(BL,L);BL.CY=L.TOP+146+k*40;BL.TY=L.TOP+f*(.505-k*.015);BL.R=(BL.TY-BL.CY)/2.63;BL.PY=BL.TY+(L.H-L.BOT-150-BL.TY)*.47;return BL}
// 每個人大小不同，但手都放在同一張桌上：頭的高度跟著調
export const fitWho=(id,L)=>{const R=L.R*(RK[id]||1);return{R,CY:L.TY-2.63*R}};
