// Original, lightweight item pictograms drawn for the Winter Soldier interface.
// Local vector artwork: no icon font, network dependency, or game-world geometry.
const ink='#152027',steel='#aebfc2',dark='#536369',wood='#9c7854',gold='#e6bf78',red='#b94f4d',green='#83917a',snow='#e2eef0';
const p=(d,f=steel)=>`<path d="${d}" fill="${f}"/>`;
const line=(d,s=snow,w=2)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
const r=(x,y,w,h,f=steel,rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const c=(x,y,rad,f=steel)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}"/>`;
const round=(x,y,rad,s=gold,w=2)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
const cartridge=(x,y)=>`<g transform="translate(${x} ${y})">${p('M0 10 5 0 10 10 10 29 0 29Z',gold)}${r(-1,26,12,4,wood,1)}${line('M2 12V24',snow,1)}</g>`;
const gunBase=p('M5 31 16 24 23 25 25 29 43 29 44 36 18 36 10 41 5 38Z',wood)+r(22,25,22,9,dark)+r(42,27,17,4,steel,1);
const ICONS={
 kar:gunBase+r(58,26,3,6,steel,1)+p('M27 34H33V39H30Z',dark)+line('M22 30H43',snow,1)+r(45,23,2,4,steel,0)+line('M35 23 37 26',steel,2),
 mp40:p('M4 35 17 26 23 28 23 34 8 39Z',dark)+r(19,24,27,10,steel)+r(45,27,15,4,dark)+p('M35 33 41 33 40 48 34 48Z',dark)+p('M22 32 28 34 26 43 21 41Z',wood)+line('M25 26H43',snow,1),
 stg:p('M4 33 16 25 22 26 23 34 10 39 4 38Z',wood)+r(19,24,30,11,dark)+r(49,27,12,4,steel)+p('M33 34 41 34 39 41 34 48 28 45Z',steel)+p('M23 33 29 34 27 44 21 41Z',wood)+r(44,20,3,5,steel,0)+line('M22 27H43',snow,1),
 mg42:p('M3 32 16 25 23 26 24 36 8 39Z',wood)+r(20,24,21,11,dark)+r(39,26,22,7,steel)+p('M29 34 34 34 32 44 27 41Z',dark)+line('M47 34 43 47M48 34 53 47',steel,2)+line('M44 28H56M44 31H56',ink,1.3)+p('M34 35 42 35 43 42 34 42Z',gold),
 gren:`<g transform="rotate(-35 32 32)">${r(27,25,10,31,wood,2)}${r(22,8,20,24,green,4)}${r(23,9,18,4,steel,1)}${r(27,51,10,5,dark,1)}${line('M27 15V26',snow,1.5)}</g>`,
 pz:`<g transform="rotate(-22 32 32)">${r(4,26,56,12,green,3)}${r(4,24,6,16,dark,2)}${r(54,24,7,16,steel,2)}${p('M19 18 31 18 31 44 19 44Z',dark)}${r(21,20,7,22,green,1)}${r(39,38,7,10,wood,2)}${line('M34 29H54',snow,1.5)}</g>`,
 bay:`<g transform="rotate(39 32 32)">${p('M28 6 36 2 38 32 33 43 27 32Z',steel)}${line('M33 8V33',snow,1.5)}${r(22,38,20,5,dark,1)}${r(27,43,10,16,wood,2)}${line('M28 46H36M28 50H36M28 54H36',ink,1.5)}</g>`,
 mine:p('M9 34 16 23 48 23 55 34 55 45 9 45Z',green)+`<ellipse cx="32" cy="34" rx="23" ry="9" fill="${dark}"/><ellipse cx="32" cy="30" rx="13" ry="6" fill="${steel}"/>`+r(27,18,10,8,gold)+line('M13 40H51',snow,1),
 snip:gunBase+r(24,18,20,6,dark,2)+r(22,17,6,8,steel,2)+r(41,17,6,8,steel,2)+r(31,23,4,4,steel,0)+r(57,26,5,6,dark,1)+line('M25 20H43',snow,1),
 flame:r(7,14,12,35,green,4)+r(20,16,11,33,green,4)+line('M13 15Q30 5 39 25',steel,2.4)+r(35,25,19,7,dark,2)+p('M48 29Q54 20 57 17Q58 25 63 28Q65 33 57 39L50 35Z',red)+p('M52 32 59 26 58 34 55 36Z',gold)+line('M8 41H30',wood,3),
 dmg:`<g transform="rotate(-18 32 32)">${cartridge(14,15)}${cartridge(27,9)}${cartridge(40,15)}</g>`+p('M8 48 16 43 25 49 17 56Z',red)+line('M17 43V55M9 49H24',gold,1.5),
 rate:round(31,34,19,steel,3)+r(27,8,8,7,gold,2)+line('M31 17V34L43 25',gold,3)+line('M8 22H16M5 31H13M8 40H15',snow,2.8)+p('M46 9 57 20 44 20Z',red),
 spd:p('M18 9 35 10 34 29 42 34 52 35 57 43 54 49 12 49 9 42 14 29Z',wood)+p('M16 12H35L33 27 17 29Z',green)+r(10,45,46,7,dark,1)+line('M24 18 34 18M23 24H34M18 52V55M26 52V55M38 52V55M49 52V55',steel,2.5)+line('M5 26H13M3 33H10',snow,2),
 hp:p('M22 9 32 14 42 9 54 17 58 40 48 44 45 30 48 57 16 57 19 30 16 44 6 40 10 17Z',green)+p('M22 9 32 19 42 9 39 26 32 24 25 26Z',snow)+line('M32 24V56M18 35H46M21 43V52M43 43V52',dark,2)+r(36,30,7,3,gold,1),
 mag:p('M12 12H23V32Q23 43 32 43Q41 43 41 32V12H52V32Q52 55 32 55Q12 55 12 32Z',red)+r(12,11,11,11,steel,1)+r(41,11,11,11,steel,1)+p('M29 12 34 12 34 19 40 16 43 22 37 28 40 36 34 39 31 32 27 39 21 36 24 28 18 22 21 17 28 20Z',wood)+line('M30 15H35M29 24H35',gold,1.4),
 regen:p('M13 25H43V46Q42 53 28 53Q14 53 13 47Z',red)+`<path d="M43 29Q60 28 56 40Q54 47 43 45" fill="none" stroke="${gold}" stroke-width="4"/>`+r(12,24,32,5,gold)+line('M20 17Q14 11 22 5M30 17Q24 11 31 4M40 17Q35 11 42 6',snow,2.7)+p('M27 32 29 38 35 38 30 42 32 48 27 44 22 48 24 42 19 38 25 38Z',gold),
 armor:p('M10 31Q10 10 33 10Q53 10 56 30L58 42 44 48 16 46 8 38Z',green)+p('M9 36 24 33 46 36 57 41 46 48 15 46Z',dark)+line('M16 25Q23 14 38 15',snow,2)+p('M19 45 17 49 39 52 48 47Z',wood),
 fire:`<g transform="rotate(36 32 32)">${cartridge(26,24)}</g>`+p('M23 32Q8 25 20 13L20 21Q26 10 29 4Q38 16 34 23Q44 19 46 12Q58 34 42 42Z',red)+p('M24 34Q22 25 31 19Q30 30 36 24Q43 38 33 42Z',gold),
 ric:line('M10 46 33 21 49 37 58 11',gold,3.8)+p('M49 11 59 8 60 19Z',gold)+p('M5 40 12 34 17 39 10 47Z',steel)+line('M26 15 32 9M36 13 38 6M41 24 48 17',snow,2),
 crit:round(32,32,21,steel,3)+round(32,32,11,red,2)+c(32,32,4,gold)+line('M32 5V18M32 46V59M5 32H18M46 32H59',gold,2.5),
 vamp:r(11,24,42,29,wood,5)+p('M11 28 17 20 47 20 53 28Z',gold)+r(17,30,30,19,green,2)+p('M29 33H35V38H40V44H35V49H29V44H24V38H29Z',snow)+line('M15 16 21 11M44 14 49 7',gold,2),
 pack:p('M24 10Q24 5 32 5Q40 5 40 10V14H35V11H29V14H24Z',steel)+r(14,13,36,43,green,6)+p('M14 13Q32 8 50 13V31H14Z',wood)+r(19,32,26,19,dark,3)+r(20,25,5,13,gold,1)+r(39,25,5,13,gold,1)+line('M21 42H43',snow,1.6)+line('M9 21V45M55 21V45',wood,4),
 luck:c(24,21,12,green)+c(39,21,12,green)+c(24,35,12,green)+c(39,35,12,green)+line('M32 29Q37 43 29 56',gold,3)+line('M32 28 23 20M32 28 40 20M32 28 23 36M32 28 40 36',snow,1.5),
 stuka:p('M30 6 34 6 37 24 57 32 57 38 36 35 35 49 44 54 44 58 32 55 20 58 20 54 29 49 28 35 7 38 7 32 27 24Z',steel)+line('M32 11V52',gold,1.5)+p('M7 43 12 42 10 51 5 52Z',red)+p('M54 43 59 44 60 52 55 51Z',red),
 trench:p('M8 39 14 28 23 28 25 41 38 41 42 28 51 28 57 39 57 51 8 51Z',wood)+r(9,43,46,9,dark,2)+p('M26 9 34 9 36 28 28 35 23 28Z',steel)+line('M30 11V28M15 37H23M42 37H50',gold,2),
 flare:c(32,18,8,gold)+line('M32 3V7M32 29V36M15 18H20M44 18H50M21 7 25 11M40 26 45 31M44 7 40 11M19 30 24 25',snow,2.8)+p('M26 37 37 34 42 54 31 58Z',red)+line('M34 39 37 51',gold,2),
 whistle:p('M8 26H34Q54 26 54 41Q54 53 38 53H29Q20 51 20 42H8Z',gold)+c(38,40,6,ink)+r(8,21,13,7,steel,2)+line('M44 15Q52 12 53 5M53 20Q61 17 62 10',snow,2.7),
 medic:r(10,19,44,35,green,6)+r(23,10,18,10,steel,2)+r(17,25,30,23,snow,4)+p('M29 28H35V34H41V40H35V46H29V40H23V34H29Z',red),
 radio:r(14,16,36,41,green,5)+r(19,23,26,11,dark,2)+line('M24 28H39',gold,2)+round(23,43,4,steel,2)+round(40,43,5,steel,2)+line('M43 16V4M49 15Q58 12 56 4',steel,2.6),
 eng:p('M12 16 32 8 52 16V33Q50 47 32 57Q14 47 12 33Z',green)+line('M20 22 32 17 44 22V33Q42 42 32 48Q22 42 20 33Z',steel,2)+p('M29 23H35V39H29Z',gold)+r(25,27,14,5,gold,1),
 mug:p('M12 20H44V47Q36 56 20 51Q12 49 12 44Z',green)+`<path d="M44 25Q59 25 56 37Q54 44 44 43" fill="none" stroke="${gold}" stroke-width="4"/>`+r(12,19,32,5,steel)+p('M25 28H31V34H37V40H31V46H25V40H19V34H25Z',snow),
 festo:c(32,32,23,dark)+round(32,32,17,steel,1.5)+round(32,32,11,steel,1.5)+c(32,32,6,red)+c(32,32,2,gold)+line('M47 10 50 5M53 20 60 18M42 4 43 10',gold,2),
 solo:p('M16 30Q17 12 33 12Q49 12 50 30L54 37 40 40H20L11 36Z',steel)+p('M13 43 25 39 40 39 52 43 57 56H7Z',green)+line('M25 48H39',gold,2),
 multi:c(32,20,9,steel)+p('M20 49Q21 31 32 31Q43 31 44 49Z',green)+c(13,25,7,steel)+p('M4 47Q4 35 13 35Q20 35 22 46Z',dark)+c(51,25,7,steel)+p('M42 46Q44 35 51 35Q60 35 60 47Z',dark),
 settings:round(32,32,19,steel,7)+round(32,32,9,gold,3)+line('M32 4V13M32 51V60M4 32H13M51 32H60M11 11 18 18M46 46 53 53M53 11 46 18M18 46 11 53',steel,6),
 exit:line('M33 9H12V55H33M26 32H58M46 20 58 32 46 44',steel,4),
 snow:line('M32 5V59M9 18 55 46M9 46 55 18M24 11 32 19 40 11M24 53 32 45 40 53M12 29 22 25 20 14M44 50 42 39 52 35M12 35 22 39 20 50M44 14 42 25 52 29',snow,2.8),
 heart:p('M32 54 11 32Q1 13 16 10Q27 8 32 20Q37 8 48 10Q63 13 53 32Z',red)+line('M12 31H23L28 21 35 40 39 31H52',snow,2.8),
 pause:r(19,12,9,40,steel,2)+r(36,12,9,40,steel,2),
 sound:p('M9 24H19L34 12V52L19 40H9Z',steel)+line('M42 22Q52 32 42 42M48 14Q65 32 48 50',gold,3),
 jump:p('M32 8 50 30H39V50H25V30H14Z',steel)+line('M16 56H48',gold,2.5),
 dash:line('M8 19 22 32 8 45M27 13 48 32 27 51',steel,5),
 chest:r(8,23,48,30,wood,4)+p('M8 25 14 14H50L56 25Z',green)+r(8,25,48,5,steel,1)+r(27,27,10,15,gold,2)+line('M15 31V51M49 31V51',dark,2),
 cookie:p('M26 11 38 11 41 22 53 19 57 28 43 36 49 50 39 56 32 43 24 56 15 50 21 36 7 28 11 19 23 22Z',wood)+c(32,15,10,wood)+c(29,13,1.7,snow)+c(35,13,1.7,snow)+line('M29 19Q32 22 35 19M32 28V37',snow,2),
};
export const ICON_KEYS=Object.freeze(Object.keys(ICONS));
export function iconMarkup(key){return ICONS[key]||ICONS.snow}
export function uiIcon(key,cls='ui-icon'){
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox','0 0 64 64');el.setAttribute('class',cls);el.setAttribute('aria-hidden','true');el.setAttribute('focusable','false');
 el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');el.innerHTML=iconMarkup(key);return el;
}
