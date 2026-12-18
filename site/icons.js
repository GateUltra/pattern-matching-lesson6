const paths={
 hand:'M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1q-3 0-5-3l-5-7q-.5-3 2-2l3 3',
 wide:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M5 5l14 14M5 19 19 5',chapters:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',trans:'M3 5h18M3 10h12M3 15h18M3 20h12',
 note:'M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14',
 lab:'M8 2h8m-6 1v7L4 19q-1 3 2 3h12q3 0 2-3l-6-9V3M8 14h8',
 pencil:'M3 21l1-5L18 2l4 4L8 20zM15 5l4 4',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',arr:'M3 12h17m-6-6 6 6-6 6',down:'M6 9l6 6 6-6',
 play:'M6 3v18l14-9z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',back:'M2 4v6h6M3 9a10 10 0 1 1 0 7',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',wave:'M3 10v5m5-9v12m5-16v20m5-16v12m4-8v4',
 check:'M4 12l5 5L21 5',undo:'M4 4v7h7M4 11q8-12 16-1 4 11-11 11',box:'M3 5h18v14H3zM8 8l4 4-4 4m6 0h3',return:'M10 4l-7 7 7 7m-7-7h17V5',hint:'M9 18c0-6-5-4-4-10Q6 2 12 2t7 6c1 6-4 4-4 10zM9 21h6'}
function I(n,size=19){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','pause'].includes(n)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/>${n==='back'?'<text x="6" y="17" stroke="none" fill="currentColor" font-size="10" font-weight="700">10</text>':''}</svg>`}
