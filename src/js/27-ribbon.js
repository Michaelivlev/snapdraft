/* ---------- main window layout (2026-12 design): drawn logo header, ribbon tabs with grouped big buttons,
   side tool rail, properties card, recent drawings strip, status bar.
   The old menu bar and tool bar stay in the page (hidden): buttons here click them or call setTool,
   so every action keeps its single handler. ---------- */
/* icons: 24-unit grid, navy line art (2px), solid parts in navy, red only where the reference sheet has red.
   g = light grey fill, g2 = darker grey, wf = white fill, yf = yellow (colors in css/v11.css) */
const IC={
cap:'<path d="M2 6.500V4a2 2 0 0 1 2-2h2.500M17.5 2H20a2 2 0 0 1 2 2v2.500M22 17.500V20a2 2 0 0 1-2 2h-2.500M6.5 22H4a2 2 0 0 1-2-2v-2.5" stroke-width="1.7"/><circle class="g" cx="12" cy="12" r="7" stroke-width="1.6"/><path d="M9.7 8L16.3 8M14.3 8l3.3 5.700M16.6 12l-3.3 5.700M14.3 16H7.700M9.7 16L6.4 10.300M7.4 12l3.3-5.7" stroke-width="1.3"/>',
region:'<rect x="1.8" y="2.8" width="20.4" height="18.4" rx="2" stroke-width="1.7" stroke-dasharray="3.2 2.1"/><path class="nf" fill-rule="evenodd" d="M7 8.6h1.7l1.2-1.7h4.2l1.2 1.7H17a1.3 1.3 0 0 1 1.3 1.3v6A1.3 1.3 0 0 1 17 17.2H7a1.3 1.3 0 0 1-1.3-1.3v-6A1.3 1.3 0 0 1 7 8.6zM12 10.1a2.7 2.7 0 1 0 .01 0z"/>',
ocr:'<path d="M3 7.5V3h4.5M16.500 3H21v4.5M21 16.500V21h-4.500M7.500 21H3v-4.500"/><path d="M7.500 8h9M12 8v8.500"/>',
lv0:'<path d="M2 18.500h20"/><path class="a" d="M12 18.500L7.500 12h9z"/><path d="M12 2.500v5M9.500 5h5"/>',
folder:'<path d="M3 19.500V5h6l2 2.500h10v12z"/><path d="M7 12h10M7 15.500h6" stroke-width="1.6"/>',
win:'<rect x="2.5" y="4" width="19" height="16" rx="1.8"/><path d="M2.5 8.5h19"/><circle class="nf" cx="5.6" cy="6.3" r=".9"/><circle class="nf" cx="8.4" cy="6.3" r=".9"/>',
full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/><path d="M3.5 3.5l5 5M20.5 3.5l-5 5M20.5 20.5l-5-5M3.5 20.5l5-5"/>',
crop:'<path class="g" d="M5.5 2h3v13.500H22v3H5.500z" stroke-width="1.5"/><path class="g" d="M2 5.500h16.500V22h-3V8.500H2z" stroke-width="1.5"/><path class="a" d="M4 20.500L20.5 3.5" stroke-width="1.7"/>',
select:'<path d="M9 17H3.500V3.500H17V8" stroke-width="1.6" stroke-dasharray="2.6 2"/><path class="g2" d="M9.5 8.500l12.3 4.8-4.8 2 4.5 4.7-1.8 1.8-4.6-4.6-2.1 4.700z" stroke-width="1.5"/>',
box:'<rect x="3" y="4" width="18" height="16" rx="1.5" stroke-dasharray="3 2.2"/>',
hand:'<path d="M8 12.5V5.3a1.4 1.4 0 0 1 2.8 0v6"/><path d="M10.8 11V3.8a1.4 1.4 0 0 1 2.8 0V11"/><path d="M13.6 11V5a1.4 1.4 0 0 1 2.8 0v6.5"/><path d="M16.4 9.5a1.4 1.4 0 0 1 2.8 0v5c0 4-2.6 7-6.6 7h-.8c-2.4 0-3.9-1-5.2-3l-3-4.6a1.4 1.4 0 0 1 2.2-1.7L8 14.5"/>',
zplain:'<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8L21.5 21.5" stroke-width="2.6"/>',
zin:'<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8L21.5 21.5" stroke-width="2.6"/><path d="M10.5 7.3v6.4M7.3 10.5h6.4"/>',
zout:'<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8L21.5 21.5" stroke-width="2.6"/><path d="M7.3 10.5h6.4"/>',
zfit:'<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8L21.5 21.5" stroke-width="2.6"/><path d="M7.5 9V7.5H9M12 7.5h1.5V9M13.5 12v1.5H12M9 13.5H7.5V12"/>',
pen:'<path class="g" d="M9.5 20.500l1-4.300L19 6.300l3 2.6-8.6 9.900z" stroke-width="1.6"/><path class="af" d="M18.3 7L20 5a1.3 1.3 0 0 1 1.9-.1l1 .9a1.3 1.3 0 0 1 .1 1.900l-1.7 2z"/><path class="nf" d="M9.2 21l.8-3.3 2.2 2z"/><path d="M2 11.500c2-4.5 6.5-6 6-2.800C7.6 11.8 3 15.5 3.8 18.500c.5 1.7 2.3 1.3 3.2.3" stroke-width="1.7"/>',
line:'<path d="M4 20L20 4"/>',
rect:'<rect class="g" x="4" y="7" width="16" height="12.5" stroke-width="1.7"/><g class="wf" stroke-width="1.4"><path d="M2.3 5.300h3.400v3.400H2.300zM18.3 5.300h3.400v3.400h-3.400zM2.3 17.800h3.400v3.400H2.300zM18.3 17.800h3.400v3.400h-3.400z"/></g><path class="a" d="M8.5 3h7M8.5 1.500v3M15.5 1.500v3" stroke-width="1.3"/>',
circle:'<circle cx="12" cy="12" r="8.5"/>',
arc:'<path d="M4 20A16 16 0 0 1 20 4"/>',
poly:'<path d="M12 3l8.5 6.2-3.2 10.3H6.7L3.5 9.2z"/>',
text:'<path class="g2" d="M1.8 3.500h14.400v5h-1.700c-.2-1.6-.9-2.4-2.2-2.400h-1.500v11.800c0 .8.4 1.1 1.4 1.100h.6v1.700H5.200v-1.700h.600c1 0 1.4-.3 1.4-1.100V6.100H5.700c-1.3 0-2 .8-2.2 2.400H1.800z" stroke-width="1.4"/><path d="M20.5 3.500v17.200M18.8 3.500h3.400M18.8 20.700h3.4" stroke-width="1.5"/>',
textA:'<path d="M4.5 21L12 3l7.5 18M7.3 14.5h9.4"/>',
cloud:'<path d="M7 18.5a3.6 3.6 0 0 1-1.4-6.9A3.7 3.7 0 0 1 9.4 6.7a4.3 4.3 0 0 1 7.6 1.2 3.9 3.9 0 0 1 2.3 6.4 3 3 0 0 1-2.8 4.2z"/>',
zig:'<path d="M2 15l3.3-7 4.5 9 4.5-9 4.5 9 3-6"/>',
brk:'<path d="M1.5 12H8l2.5-7.5 3.5 15 2.5-7.5h6"/>',
call:'<rect x="8" y="3" width="13" height="9" rx="1.5"/><path d="M10 12L4 20M4 20l.6-4.200M4 20l3.900-1.700"/>',
keys:'<rect x="2.500" y="6" width="19" height="12.500" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7.500 14.500h9"/>',
stor:'<path d="M4.500 6.500h15V20.500h-15V3.500h15M4.500 6.500l3.600 4M19.500 3.500l-.6 3-3 4"/>',
wtie:'<path d="M4 3v18M20 3v18M7.500 9.500V7h9v2.500M7.500 17.500V15h9v2.500"/>',
stir:'<rect x="3.5" y="3" width="17" height="18" rx="3.4"/><path d="M9 3l3.600 3.600M3.500 8.500l3.600 3.600" stroke-width="1.7"/><circle class="nf" cx="16.800" cy="6.700" r="1.500"/><circle class="nf" cx="7.200" cy="17.300" r="1.500"/><circle class="nf" cx="16.800" cy="17.300" r="1.500"/>',
tie:'<path d="M16.5 9L12 4H7.5v16H12l4.5-5"/>',
print:'<path d="M7 8V3h10v5M7 17H4.5A1.5 1.5 0 0 1 3 15.5V9.5A1.5 1.5 0 0 1 4.5 8h15A1.5 1.5 0 0 1 21 9.5v6a1.5 1.5 0 0 1-1.5 1.5H17"/><path d="M7 14h10v7H7z"/>',
arrow:'<path class="af" d="M11.5 3.300h10v6.400h-10L8.8 6.500z"/><path d="M11.5 3.300h10v6.400h-10L8.8 6.500z" stroke-width="1.5"/><path d="M8.8 6.500H7.500L5.7 13" stroke-width="1.7" transform="translate(-.5)"/><path class="af" d="M2.5 21l1-8.3 5 2.400z"/><path d="M2.5 21l1-8.3 5 2.400z" stroke-width="1.4"/>',
hl:'<path class="y" d="M3 20.500h13"/><path class="yf" d="M9 12.700L17.3 3l4.2 3.6-8.3 9.700z" stroke-width="1.6"/><path class="g2" d="M9 12.700l4.2 3.6-2.2 2-4.3-.5.5-2.800z" stroke-width="1.5"/><path class="nf" d="M6.8 17.200l3 1.6-1.5 1.700H4z"/>',
dimh:'<path d="M2.5 4.500v15M21.5 4.500v15" stroke-width="1.9"/><path class="a" d="M4 12h16M7.5 8.800L4.2 12l3.3 3.200M16.5 8.800l3.3 3.2-3.3 3.2" stroke-width="1.7"/>',
ang:'<path d="M21 20.500H2.500L16 3.5" stroke-width="1.9"/><path d="M7.5 20.300a5.5 5.5 0 0 0-1.7-3.9" stroke-width="1.5"/><path class="a" d="M16.3 18.300a13.5 13.5 0 0 0-3.3-7.400M13.8 16.300l2.5 2.2 1.7-2.800M12.8 13.900l.1-3.2 3.2.3" stroke-width="1.5"/>',
dia:'<circle class="g" cx="11" cy="13" r="8.7" stroke-width="1.7"/><path class="a" d="M5.5 18.500l11-11M5.3 14.700v4h4M12.7 7.300h4v4" stroke-width="1.6"/><circle cx="20.5" cy="4" r="2.1" stroke-width="1.3"/><path d="M18.3 6.300l4.4-4.6" stroke-width="1.3"/>',
rad:'<circle class="g" cx="11" cy="13" r="8.7" stroke-width="1.7"/><path class="a" d="M11 13l5.3-5.300M12.5 7.500h4v4" stroke-width="1.6"/><circle class="nf" cx="11" cy="13" r="1.6"/><path class="a" d="M19 7V1.500h1.700a1.5 1.5 0 0 1 0 3H19M20.7 4.500L22.5 7" stroke-width="1.3"/>',
people:'<circle cx="8.5" cy="8" r="3.6"/><path d="M2 20c0-4 2.8-6.3 6.5-6.3S15 16 15 20"/><path class="a" d="M15.5 4.7a3.6 3.6 0 0 1 0 6.7M17.5 14.2c2.7.7 4.5 2.7 4.5 5.8"/>',
note:'<path d="M3.5 4.5h17v11.5h-9.5L6 20.5v-4.5H3.5z"/><path d="M7 8.5h10M7 12h7"/>',
lvl:'<path d="M1.5 12.500h21" stroke-width="1.9"/><path class="g" d="M15 12.300l-2.8-4h5.600z" stroke-width="1.4"/><path d="M15 8.300V3.500h6.5" stroke-width="1.4"/><path d="M6.5 13L3 18h7z" stroke-width="1.4" transform="matrix(1 0 0 -1 0 31)"/><path class="af" d="M6.5 13.200h3.300L6.5 18z"/><path d="M2.5 18.300h8.500M6.5 18v3" stroke-width="1.4"/>',
cal:'<circle class="g" cx="9.5" cy="10" r="5.3" stroke-width="1.6"/><path d="M9.5 2v16M1.5 10h16" stroke-width="1.6"/><circle class="af" cx="9.5" cy="10" r="2.7"/><path d="M19 2.500h3v15h-3M20 6.200h2M20 10h2M20 13.700h2M2 20v2.500h15V20M5.8 21v1.500M9.5 21v1.500M13.2 21v1.5" stroke-width="1.3"/>',
area:'<path class="g" d="M2.5 21V9H9V3h12.500v11.500H15V21z" stroke-width="1.7"/><path d="M2.8 14.500L8.3 9M3 20L18.5 4.500M9 20.500L21 8.500M9.3 7.500L13.5 3.3" stroke-width="1.150"/>',
bar:'<path d="M5.8 21.2L2.8 18.2 18.2 2.8l3 3z"/><path d="M6.5 14.5l3 3M9.5 11.5l3 3M12.5 8.5l3 3M15.5 5.5l3 3" stroke-width="1.5"/>',
mesh:'<rect class="g" x="2.5" y="2.5" width="19" height="19" rx="3.2" stroke-width="1.6"/><rect class="a" x="5.5" y="5.5" width="13" height="13" rx="1.8" stroke-width="1.5"/><path class="a" d="M7 5.700l4 4M5.7 7l4 4" stroke-width="1.3"/><g class="nf"><circle cx="7.3" cy="7.3" r="1.250"/><circle cx="12" cy="7.3" r="1.250"/><circle cx="16.7" cy="7.3" r="1.250"/><circle cx="16.7" cy="12" r="1.250"/><circle cx="7.3" cy="12" r="1.250"/><circle cx="7.3" cy="16.7" r="1.250"/><circle cx="12" cy="16.7" r="1.250"/><circle cx="16.7" cy="16.7" r="1.250"/></g>',
dots:'<circle cx="6" cy="8" r="2.4"/><circle cx="12" cy="8" r="2.4"/><circle cx="18" cy="8" r="2.4"/><circle class="nf" cx="6" cy="16" r="2.4"/><circle class="nf" cx="12" cy="16" r="2.4"/><circle class="nf" cx="18" cy="16" r="2.4"/>',
rlab:'<circle cx="17" cy="7" r="4.2"/><path d="M12.8 7H9.5L3.5 19"/><circle class="nf" cx="3.5" cy="19" r="1.7"/>',
bolts:'<path d="M2.500 7h4v10h-4zM6.500 9.500h15v5h-15M14 6.500h4v11h-4z"/><path class="a" d="M9 4v16"/>',
bolth:'<path d="M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500z"/><circle class="a" cx="12" cy="12" r="7"/>',
boltn:'<path d="M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500z"/><circle cx="12" cy="12" r="4.600"/><path class="a" d="M14.600 12A2.600 2.600 0 1 1 12 9.400"/>',
weld:'<path d="M2.500 21l6-7h13M2.500 21l1-4M2.500 21l3.800-1.600"/><path class="a" d="M12 14V5.500l8.500 8.500"/>',
profs:'<path d="M2.500 6.500h19v11h-19z"/><path class="a" d="M2.500 9.200h19M2.500 14.800h19"/>',
steel:'<g stroke-width="1.4"><path class="g" d="M4.5 8.500L14 3h7.500L12 8.500z"/><path class="g2" d="M12 8.500L21.5 3v2.400L12 11zM9.5 17L19 11.400h2.500L12 17.200z"/><path class="g2" d="M12 17.200l9.5-5.700v2.400L12 19.700z"/><path class="g" d="M4.5 8.500H12V11H9.500v6.200H12v2.500H4.500v-2.500H7V11H4.500z"/></g><path class="a" d="M1.3 8.700v10.800M.3 8.700h2M.3 19.500h2M14.5 21.700l7.5-4.4" stroke-width="1.3"/>',
prof:'<path class="nf" d="M4 3h16v3.6h-6.1v10.8H20V21H4v-3.6h6.1V6.6H4z"/>',
rhs:'<rect x="3.5" y="3.5" width="17" height="17" rx="2.6"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
upn:'<path class="nf" d="M5 3h14v4.5h-9.2v9H19V21H5z"/>',
angl:'<path class="nf" d="M5 3h4.5v13.5H19V21H5z"/>',
pipe:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/>',
undo:'<path d="M8.5 14L3.5 9l5-5"/><path d="M3.5 9h10.5a6 6 0 0 1 0 12h-3"/>',
redo:'<path d="M15.5 14l5-5-5-5"/><path d="M20.5 9H10a6 6 0 0 0 0 12h3"/>',
del:'<path class="a" d="M3.5 6h17M9 6V3.5h6V6M5.8 6l1 15h10.4l1-15M10 10v7M14 10v7"/>',
dup:'<rect x="8.5" y="8.5" width="12" height="12" rx="1.6"/><path d="M15.5 8.5V5.1A1.6 1.6 0 0 0 13.9 3.5H5.1a1.6 1.6 0 0 0-1.6 1.6v8.8a1.6 1.6 0 0 0 1.6 1.6h3.4"/>',
all:'<rect x="3" y="3" width="18" height="18" rx="1.5" stroke-dasharray="3 2.4"/><path d="M7.5 12.5l3 3 6-7"/>',
move:'<path class="g" d="M12 1.500l3.7 4H13.300v4h-2.600v-4H8.300zM12 22.500l3.7-4H13.300v-4h-2.600v4H8.300zM1.5 12l4-3.700v2.400h4v2.600h-4v2.400zM22.5 12l-4-3.700v2.400h-4v2.600h4v2.400z" stroke-width="1.4"/>',
copy:'<path d="M5.5 16.500H4A1.7 1.7 0 0 1 2.3 14.800V4.500A1.7 1.7 0 0 1 4 2.800h12a1.7 1.7 0 0 1 1.7 1.700V6" stroke-width="1.6"/><rect class="g" x="5.7" y="6" width="16" height="14.5" rx="1.7" stroke-width="1.6"/><path class="g2" d="M5.9 17.500l4.3-4.7 3.5 3.5 2.7-2.5 5.1 4.300v1.200a1 1 0 0 1-1 1H7a1 1 0 0 1-1.1-1z" stroke-width="1.3"/><circle class="af" cx="17.7" cy="10" r="1.8"/>',
pdf:'<path class="fr" d="M4.2 1.5h10.3l5.8 5.8v13.7a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V3.2a1.7 1.7 0 0 1 1.7-1.7z"/><path class="fd" d="M14.5 1.5v4.3a1.5 1.5 0 0 0 1.5 1.5h4.3z"/><text x="11.4" y="16.8" text-anchor="middle">PDF</text>',
png:'<path class="fn" d="M4.2 1.5h10.3l5.8 5.8v13.7a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V3.2a1.7 1.7 0 0 1 1.7-1.7z"/><path class="fd" d="M14.5 1.5v4.3a1.5 1.5 0 0 0 1.5 1.5h4.3z"/><text x="11.4" y="16.8" text-anchor="middle">PNG</text>',
dxf:'<path class="fn" d="M4.2 1.5h10.3l5.8 5.8v13.7a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V3.2a1.7 1.7 0 0 1 1.7-1.7z"/><path class="fd" d="M14.5 1.5v4.3a1.5 1.5 0 0 0 1.5 1.5h4.3z"/><text x="11.4" y="16.8" text-anchor="middle">DXF</text>',
svg:'<path class="fn" d="M4.2 1.5h10.3l5.8 5.8v13.7a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7V3.2a1.7 1.7 0 0 1 1.7-1.7z"/><path class="fd" d="M14.5 1.5v4.3a1.5 1.5 0 0 0 1.5 1.5h4.3z"/><text x="11.4" y="16.8" text-anchor="middle">SVG</text>',
table:'<rect class="g" x="2.5" y="3.5" width="19" height="17" rx="1.3" stroke-width="1.6"/><path class="af" d="M3.3 4.300h17.400v4H3.300z"/><path d="M2.5 8.800h19M2.5 12.700h19M2.5 16.600h19M8.3 8.800v11.700M14.9 8.800v11.7" stroke-width="1.4"/>',
new:'<path d="M5 2.5h10l4.5 4.5v14.5H5z"/><path d="M15 2.5V7h4.5"/><path class="a" d="M12 10.5v7M8.5 14h7"/>',
open:'<path d="M3 19V5h6l2 2.5h9V10"/><path d="M3 19l3-8.5h16L19 19z"/>',
save:'<path d="M4 3h13l3 3v15H4z"/><path d="M8 3v5h8V3"/><rect x="7.5" y="13" width="9" height="8"/>',
tpl:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><path class="a" d="M17 13.5v7M13.5 17h7"/>',
recent:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
grid:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>',
snap:'<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle class="nf" cx="12" cy="12" r="1.8"/>',
page:'<path d="M5 2.5h10l4.5 4.5v14.5H5z"/><path d="M15 2.5V7h4.5"/><path d="M8 12h8M8 15.5h8M8 19h5" stroke-width="1.6"/>',
panel:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M15 4v16M17 8h2M17 11h2M17 14h2"/>',
layers:'<path d="M12 3l9.5 5-9.5 5-9.5-5z"/><path d="M2.5 12.5l9.5 5 9.5-5M2.5 16.5l9.5 5 9.5-5"/>',
gear:'<path d="M10.3 2.5h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.6-.5v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8z"/><circle cx="12" cy="12" r="3.3"/>',
lang:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/>',
doc:'<path d="M5 2.5h14v19H5z"/><path d="M8.5 7h7M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>',
help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.7 2.6c-.6.3-1 .8-1 1.5v.8"/><circle class="nf" cx="12" cy="17.3" r="1.1"/>',
info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v6"/><circle class="nf" cx="12" cy="7.6" r="1.1"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',
home:'<path class="nf" d="M12 3l9.5 8.2-1.3 1.5L19 11.7V21h-5v-6h-4v6H5v-9.3l-1.2 1L2.5 11.2z"/>',
edit:'<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M14.3 6.2l3 3"/>',
wrench:'<path class="nf" d="M21.4 6.6l-3.5 3.5-3.2-.9-.9-3.2 3.5-3.5a6 6 0 0 0-7.6 7.7L2.9 17a2.9 2.9 0 0 0 4.1 4.1l6.8-6.8a6 6 0 0 0 7.6-7.7z"/>',
eng:'<path d="M3 7.5h18M3 12h18M3 16.5h18M7.5 3v18M12 3v18M16.5 3v18"/>',
view:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle class="nf" cx="12" cy="12" r="3.2"/>',
export:'<path d="M14 3.5h6.5V10M20.5 3.5L11 13"/><path d="M18 14v5.5A1.5 1.5 0 0 1 16.5 21h-12A1.5 1.5 0 0 1 3 19.5v-12A1.5 1.5 0 0 1 4.5 6H10"/>',
xy:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle class="nf" cx="12" cy="12" r="1.6"/>',
quake:'<path d="M4 3v17h17"/><path class="a" d="M4 15L7.5 6.5h4.5C13.5 12.5 16.5 15 21 16"/>',
dlw:'<path d="M12 3v11M7.5 10l4.5 4.5 4.5-4.5M4 16.5V20h16v-3.5"/>',
scroll:'<path d="M5 3h14v18H5z" stroke-dasharray="3 2.2"/><path d="M12 6.5v11M9 14.5l3 3 3-3"/>',
zoom:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>'};
const icn=(k,c='')=>`<svg class="ic${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`;
/* Michael's logo image (css/brand.css) */
const LOGO='<span class="brand-logo" role="img" aria-label="SnapDraft"></span>';
const RIB_EN={"כלים נוספים":"More tools",'QuakeCore: מחשבון ספקטרום תגובה לפי ת"י 413':"QuakeCore: response spectrum calculator, SI 413","הורדה ל-Windows":"Download for Windows","הורדת התוכנה ל-Windows (GitHub)":"Download the Windows app (GitHub)","גלילה":"Scroll","ענן וזיגזג":"Cloud & zigzag","ענן":"Cloud","ענן חופשי":"Free cloud","זיגזג":"Zigzag","קו שבר":"Break line","חישוק":"Stirrup","קלמרה":"Cross-tie","הדפסה":"Print","גודל תצוגה":"Interface size","העתקה":"Copy","כלי סקיצות להנדסת מבנים":"Structural Engineering Sketch Tool","בית":"Home","צילום":"Capture","צילום וייבוא":"Capture & import","מסך":"Screen","אזור":"Region","חלון":"Window","חדש":"New","פתיחה":"Open","תבניות":"Templates","ניווט":"Navigation","ניווט ושליטה":"Navigation","בחירה":"Select","בחירת אזור":"Box select","הזזה":"Pan","תזוזה ידנית":"Pan","זום":"Zoom","הגדלה":"Zoom in","הקטנה":"Zoom out","התאמה":"Fit","שרטוט":"Drawing","שרטוט בסיסי":"Basic drawing","קו":"Line","מלבן":"Rectangle","עיגול":"Circle","קשת":"Arc","צורה":"Shape","צורות":"Shapes","חץ":"Arrow","טקסט":"Text","סימון":"Markup","מרקר":"Highlighter","יד חופשית":"Freehand","הנדסה":"Engineering","מידה":"Dimension","מידות והערות":"Dimensions & notes","מידה רגילה":"Dimension","זווית":"Angle","קוטר":"Diameter","רדיוס":"Radius","מפלס":"Level","כיול":"Calibrate","שטח":"Area","הערה":"Note","ברזל":"Rebar","ברזל זיון":"Reinforcement","מוט זיון":"Rebar","רשת זיון":"Mesh","חתך מוטות":"Bar section","תווית ברזל":"Bar label","פרט זיון":"Bar schedule","פלדה":"Steel","פרופילי פלדה":"Steel profiles","פרופיל פלדה":"Steel profile","זווית L":"Angle L","צינור":"Pipe","טבלה":"Table","עריכה":"Edit","עריכה ושינוי":"Edit & modify","ביטול":"Undo","חזרה":"Redo","מחיקה":"Delete","שכפול":"Duplicate","בחירת הכל":"Select all","הזזה וגודל":"Move & resize","ייצוא":"Export","ייצוא והפקה":"Export & output","העתק תמונה":"Copy image","קובץ":"File","שמירה":"Save","אחרונים":"Recent","חיתוך":"Crop","תצוגה":"View","תצוגה והגדרות":"View & settings","רשת":"Grid","הצמדה":"Snap","דף וקנ\"מ":"Page & scale","מאפיינים":"Properties","הגדרות":"Settings","הגדרות כלליות":"General settings","הגדרות צילום":"Capture settings","תמיכה":"Support","משוב":"Feedback","תנאי שימוש":"Terms of use","תנאי שימוש ורישיון":"Terms of use and license","לשוניות":"Tabs","סרגל כלים":"Toolbar","אוטומטי":"Auto","לאורך":"portrait","לרוחב":"landscape","לחץ לשינוי גודל הדף או קנה המידה":"Click to change page size or scale","פתיחת קובץ":"Open file","צילום מסך לא נתמך בדפדפן הזה. השתמש ב-Win+Shift+S ואז Ctrl+V":"Screen capture is not supported in this browser. Use Win+Shift+S, then Ctrl+V","שרטוטים מוכנים":"Templates"};
const RT=s=>I18N?(RIB_EN[s]||tr(s)):s;
/* action: t:tool | c:element id to click | m:capture menu mode | f:steel family | g:rebar grade | z:in/out | snap | pg | panel */
const DSK=!!window.desktop,WIN_URL='https://github.com/Michaelivlev/snapdraft/releases/latest',QC_URL='https://quakecore.netlify.app/';
const RIB=[['home','בית','home',[
  ['קובץ',[['new','דף חדש','c:bNew']]],
  ['צילום',[['cap','מסך','w:full'],['region','אזור','w:region'],['win','חלון','w:window'],['scroll','גלילה',window.desktop?'m:scroll':'w:scroll']]],
  ['ניווט',[['select','בחירה','t:select'],['move','הזזה','t:pan'],['zplain','זום','z:in']]],
  ['שרטוט',[['line','קו','t:line'],['rect','מלבן','t:rect'],['arrow','חץ','t:arrow'],['text','טקסט','t:text']]],
  ['הנדסה',[['dimh','מידה','t:dim'],['mesh','ברזל','t:bar'],['steel','פלדה','t:prof']]],
  ['',[['undo','ביטול','c:bUndo'],['redo','חזרה','c:bRedo'],['del','מחיקה','c:mDel']]],
  ['ייצוא',[['table','טבלה','c:bSched'],['print','הדפסה','c:bPrint'],['pdf','PDF','c:bPdf'],['dxf','DXF','c:bDxf']]]]],
 ['edit','עריכה','edit',[
  ['שרטוט בסיסי',[['line','קו','t:line'],['rect','מלבן','t:rect'],['circle','עיגול','t:circle'],['arc','קשת','t:arc'],['poly','צורה','t:poly'],['text','טקסט','t:text'],['pen','יד חופשית','t:pen'],['hl','מרקר','t:hl']]],
  ['מידות והערות',[['dimh','מידה','t:dim'],['ang','זווית','t:ang'],['dia','קוטר','t:dia'],['rad','רדיוס','t:rad'],['lvl','מפלס','t:lvl'],['lv0','נקודת 0.00','t:lv0'],['area','שטח','t:area'],['cal','כיול','t:cal'],['call','הערה עם חץ','t:call']]],
  ['עריכה ושינוי',[['dup','שכפול','c:mDup'],['all','בחירת הכל','c:mAll'],['crop','חיתוך','c:bCrop'],['ocr','זיהוי טקסט','t:ocr'],['open','פתיחה','c:bOpen']]]]],
 ['eng','הנדסה','eng',[
  ['ברזל זיון',[['bar','מוט זיון','t:bar'],['stir','חישוק','t:stir'],['mesh','רשת','t:mesh'],['dots','חתך מוטות','t:dot'],['rlab','תווית ברזל','t:rl'],['table','פרט זיון','c:bSched']]],
  ['פרופילי פלדה',[['prof','פרופיל פלדה','f:IPE'],['profs','מבט צד','pv:side'],['rhs','RHS','f:RHS'],['upn','UPN','f:UPN'],['angl','זווית L','f:L'],['pipe','צינור','f:CHS']]],
  ['ברגים וריתוך',[['bolts','בורג בחתך','bv:side'],['bolth','מבט ראש','bv:head'],['boltn','מבט אום','bv:nut'],['weld','סימן ריתוך','t:weld']]],
  ['ענן וזיגזג',[['cloud','ענן','t:cloud'],['poly','ענן חופשי','t:cloudp'],['zig','זיגזג','t:zig'],['brk','קו שבר','t:brk']]],
  ['תבניות',[['tpl','שרטוטים מוכנים','c:mTpl']]]]],
 ['pdf','PDF','doc',[]],
 ['view','תצוגה','view',[
  ['ניווט ושליטה',[['zin','הגדלה','z:in'],['zout','הקטנה','z:out'],['zfit','התאמה','c:bFit'],['move','תזוזה ידנית','t:pan']]],
  ['תצוגה והגדרות',[['grid','רשת','c:mGrid'],['snap','הצמדה','snap'],['page','דף וקנ"מ','pg'],['panel','מאפיינים','panel'],['recent','אחרונים','c:bRecent']]]]],
 ['export','ייצוא','export',[
  ['ייצוא והפקה',[['print','הדפסה','c:bPrint'],['pdf','PDF','c:bPdf'],['png','PNG','c:bPng'],['dxf','DXF','c:bDxf'],['svg','SVG','c:bSvg'],['table','טבלה','c:bSched'],['copy','העתק תמונה','c:bCopy']]],
  ['קובץ',[['new','חדש','c:bNew'],['open','פתיחה','c:bOpen'],['save','שמירה','c:bSave'],['tpl','תבניות','c:mTpl']]]]],
 ['set','הגדרות','gear',[
  ['הגדרות',[['gear','הגדרות כלליות','c:mPref'],['keys','קיצורי מקלדת','c:mKeys'],['lang',I18N?'עברית':'English','c:bLang'],['cap','הגדרות צילום','m:set','dsk']]],
  ['גודל תצוגה',[['minus','הקטנה','ui:-'],['plus','הגדלה','ui:+'],['zfit','100%','ui:0']]],
  ['תמיכה',[['mail','משוב','c:mFb'],['doc','תנאי שימוש','c:mEula']]],
  ['כלים נוספים',[['quake','QuakeCore','qc']]]]]];
const RAIL=[['select','בחירה','select'],['box','בחירת אזור','select','',1],['pen','יד חופשית','pen'],['arc','קשת','arc'],['circle','עיגול','circle'],['textA','טקסט','text'],['dimh','מידה','dim','dim'],['mesh','ברזל זיון','bar','rebar'],['layers','צורות','rect','shape']];
const CATI={'גודל תצוגה':'zin','שרטוט בסיסי':'edit','מידות והערות':'dimh','ענן וזיגזג':'cloud','עריכה ושינוי':'wrench','ברזל זיון':'bar','פרופילי פלדה':'prof','ברגים וריתוך':'bolts','תבניות':'tpl','ניווט ושליטה':'xy','תצוגה והגדרות':'view','ייצוא והפקה':'export','קובץ':'open','הגדרות':'gear','תמיכה':'mail','כלים נוספים':'eng'};
let ribTab='home';
function profAct(k){if(!PR[k])return;defs.fam=k;const ks=Object.keys(PR[k].d);defs.sz=ks[Math.floor(ks.length/3)];const tl=tkList(defs);if(tl.length)defs.tk=tl[Math.min(2,tl.length-1)];setTool('prof')}
function ribAct(a){const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);
 if(k==='t')return setTool(v);
 if(k==='c'){const el=$('#'+v);if(el)el.click();return}
 if(k==='m'){const b=document.querySelector(`#capMenu [data-m="${v}"]:not([data-d])`);if(b)b.click();return}
 if(k==='w')return DSK?ribAct('m:'+v):v==='scroll'?scrollDlg():webCap(v);
 if(k==='f')return profAct(v);
 if(k==='pv'){defs.view=v;return setTool('prof')}
 if(k==='bv'){defs.bv=v;return setTool('bolt')}
 if(k==='g'){defs.g=v;setTool('bar');return}
 if(k==='pf')return pdfAct(v);
 if(k==='ui')return setUi(v==='0'?100:uiPct+(v==='+'?10:-10));
 if(k==='z'){const r=svg.getBoundingClientRect();zoomAt(r.width/2,r.height/2,v==='in'?1.25:.8);return}
 if(a==='qc'){window.open(QC_URL,'_blank','noopener');return}
 if(a==='snap'){doc.set.snap=!doc.set.snap;save();panel();return}
 if(a==='pg'){const r=$('#fPg').getBoundingClientRect();openPgPop(r.left+r.width/2,r.top-230);return}
 if(a==='panel'){if(innerWidth<=760)panelEl.classList.toggle('open');else $('#mPanel').click()}}
async function webCap(mode){const md=navigator.mediaDevices;if(!md||!md.getDisplayMedia)return toast(RT('צילום מסך לא נתמך בדפדפן הזה. השתמש ב-Win+Shift+S ואז Ctrl+V'));
 let st;const cc=window.CaptureController?new CaptureController():null;try{st=await md.getDisplayMedia({...(cc?{controller:cc}:{}),video:{displaySurface:mode==='full'?'monitor':'window'},audio:false})}catch(_){return}
 /* stay in SnapDraft: do not jump to the window that was captured */
 if(cc)for(const b of['focus-capturing-application','no-focus-change'])try{cc.setFocusBehavior(b);break}catch(_){}
 try{const v=document.createElement('video');v.muted=true;v.srcObject=st;await v.play();await new Promise(r=>setTimeout(r,250));const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
  st.getTracks().forEach(t=>t.stop());const r=mode==='region'?await pickRegion(c):c;if(!r)return;await addImage(r.toDataURL('image/png'));fit();setTool('select')}catch(_){toast(RT('הצילום נכשל. נסה שוב'))}finally{st.getTracks().forEach(t=>t.stop())}}
function ribBtn(b){const [ic,n,a]=b;return `<button class="rbb" data-a="${a}"${a.startsWith('t:')?` data-tl="${a.slice(2)}"`:''}${ic==='lang'?' data-nt':''}>${icn(ic)}<span>${RT(n)}</span></button>`}
function buildRibbon(){const T=RIB.find(t=>t[0]===ribTab)||RIB[0];
 $('#ribTabs').innerHTML=`<button class="nwb" data-a="c:bNew" title="${esc(tr('פותח דף ריק. השרטוט הפתוח נשמר באחרונים (Alt+N)'))}">${icn('plus')}<span>${RT('דף חדש')}</span></button>`+RIB.map(t=>`<button class="rt${t[0]===ribTab?' on':''}" data-tab="${t[0]}" role="tab" aria-selected="${t[0]===ribTab}">${icn(t[2])}${RT(t[1])}</button>`).join('');
 $('#ribBody').innerHTML=T[3].filter(g=>!g[2]||(g[2]==='dsk')===DSK).map(g=>`<div class="rgp${CATI[g[0]]&&ribTab!=='home'?' cat':''}"><div class="rgn">${CATI[g[0]]&&ribTab!=='home'?icn(CATI[g[0]]):''}<span>${g[0]?RT(g[0]):''}</span></div><div class="rgb">${g[1].filter(b=>b[3]!=='dsk'||DSK).map(ribBtn).join('')}</div></div>`).join('');
 syncTl()}
/* on-state for tool buttons and toggles */
function syncTl(){const G=grpOf(tool);
 document.querySelectorAll('[data-tl]').forEach(b=>{const g=b.dataset.tg;b.classList.toggle('on',g?!!G&&G.g===g:b.dataset.tl===tool||(b.dataset.tl==='stir'&&TIEFAM.includes(tool)))});
 const on=(a,v)=>document.querySelectorAll(`[data-a="${a}"]`).forEach(b=>b.classList.toggle('on',v));
 on('pv:side',tool==='prof'&&defs.view==='side');for(const x of['side','head','nut'])on('bv:'+x,tool==='bolt'&&defs.bv===x);on('c:mGrid',!!doc.set.gridOn);on('snap',!!doc.set.snap);on('c:bRecent',$('#bRecent').classList.contains('on'));on('c:bSched',schedEl.classList.contains('open'));on('panel',!$('main').classList.contains('nopan'))}
function pgLabel(){const S=doc.set,el=$('#pgl');if(!el)return;el.textContent=S.page==='auto'?RT('אוטומטי'):S.page==='custom'?`${S.pw}×${S.ph}`:`${S.page} ${RT(S.orient==='port'?'לאורך':'לרוחב')}`}
(()=>{
 /* header: logo, tagline, building sketch, round icon buttons */
 const lg=$('.logo');lg.innerHTML=LOGO;
 lg.insertAdjacentHTML('afterend',`<span class="hsep"></span><span class="sub" dir="ltr">Structural Engineering Sketch Tool</span><span class="hsp"></span><span class="brand-bld" aria-hidden="true"></span>`);
 /* QuakeCore: Michael's response spectrum calculator, SI 413 (opens in the browser, also from the Windows app) */
 $('#bLang').insertAdjacentHTML('beforebegin',`<a class="dlw qcl" id="bQc" href="${QC_URL}" target="_blank" rel="noopener" title="${RT('QuakeCore: מחשבון ספקטרום תגובה לפי ת"י 413').replace(/"/g,'&quot;')}">${icn('quake')}<span>QuakeCore</span></a>`);
 /* website only: where to get the Windows program (releases/latest always shows the newest one) */
 if(!DSK)$('#bLang').insertAdjacentHTML('beforebegin',`<a class="dlw" id="bWin" href="${WIN_URL}" target="_blank" rel="noopener" title="${RT('הורדת התוכנה ל-Windows (GitHub)')}">${icn('dlw')}<span dir="auto">${RT('הורדה ל-Windows')}</span></a>`);
 $('#bLang').insertAdjacentHTML('afterend',`<button class="hic" data-a="c:mPref" title="${RT('הגדרות כלליות')}">${icn('gear')}</button><button class="hic" data-a="c:mFb" title="${RT('משוב')}">${icn('help')}</button><button class="hic" data-a="c:mEula" title="${RT('תנאי שימוש ורישיון')}">${icn('info')}</button>`);
 /* ribbon */
 $('#tbar').insertAdjacentHTML('beforebegin',`<div id="ribbon"><div id="ribTabs" role="tablist" aria-label="${RT('לשוניות')}"></div><div id="ribBody" role="toolbar" aria-label="${RT('סרגל כלים')}"></div></div>`);
 $('#ribTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;ribTab=b.dataset.tab;buildRibbon()});
 document.addEventListener('click',e=>{const b=e.target.closest('#ribbon [data-a],header [data-a],#rail [data-a],#recent [data-a]');if(!b)return;ribAct(b.dataset.a);setTimeout(syncTl,0)});
 buildRibbon();
 /* side tool rail */
 const r=document.createElement('nav');r.id='rail';r.setAttribute('aria-label',RT('סרגל כלים'));
 r.innerHTML=RAIL.map(b=>`<button class="rb2${b[3]?' more':''}" data-a="t:${b[2]}"${b[4]?'':` data-tl="${b[2]}"`}${b[3]?` data-tg="${b[3]}"`:''} title="${esc(RT(b[1]))}" aria-label="${esc(RT(b[1]))}">${icn(b[0])}</button>`).join('');
 $('main').prepend(r);
 /* properties card title (gear + chevron); click the red bar to fold the card */
 panelEl.style.setProperty('--pt',JSON.stringify(RT('מאפיינים')));
 panelEl.addEventListener('click',e=>{if(e.target===panelEl&&e.offsetY<44)panelEl.classList.toggle('fold')});
 /* recent drawings: open-file button */
 $('#rBody').insertAdjacentHTML('afterend',`<button class="hb rof" data-a="c:bOpen">${icn('open')}${RT('פתיחת קובץ')}</button>`);
 /* status bar */
 $('#xy').insertAdjacentHTML('beforebegin',icn('xy'));
 $('#zm').parentElement.insertAdjacentHTML('afterbegin',icn('zoom'));
 $('#zm').parentElement.insertAdjacentHTML('afterend',`<button class="fpg" id="fPg" title="${RT('לחץ לשינוי גודל הדף או קנה המידה')}">${icn('page')}<b id="pgl"></b></button>`);
 $('#fPg').onclick=()=>ribAct('pg');
 $('footer').insertAdjacentHTML('beforeend',`<span class="fbr">${LOGO}</span>`);
 const _av=applyView;applyView=function(){_av();pgLabel()};pgLabel();
 const em=$('#empty>div');if(em)em.insertAdjacentHTML('afterbegin',`<span class="startlogo brand-icon"></span>`);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rail,#ribbon'))setTimeout(syncTl,0)},true);
})();
