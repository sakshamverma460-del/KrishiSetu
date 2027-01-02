import React from 'react'

// A landscape drawn in the page so the single-file release needs no extra request.
export function Harvest() {
  return <svg className="harvest" viewBox="0 0 600 360" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sunlight" x2="0" y2="1">
        <stop stopColor="#ffe5a1"/><stop offset="1" stopColor="#fba64c"/>
      </linearGradient>
      <linearGradient id="furrows" x2="0" y2="1">
        <stop stopColor="#efb844"/><stop offset="1" stopColor="#b07126"/>
      </linearGradient>
    </defs>
    <circle cx="403" cy="162" r="145" fill="#ffdd8a" opacity=".045"/>
    <circle cx="403" cy="162" r="119" fill="#ffdd8a" opacity=".08"/>
    <circle cx="403" cy="162" r="96" fill="url(#sunlight)"/>
    <path d="M219 104q13-3 21 8 3-13 19-17m-49 37q9-2 15 5 4-10 13-11m34-50q9-2 15 6 4-10 15-12" stroke="#ffe3aa" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d="M45 246Q145 122 295 177T600 113V360H45" fill="#498877"/>
    <path d="M70 246Q204 192 344 207Q441 155 600 168V360H70" fill="#81aa69"/>
    <path d="M0 300Q120 166 263 209T600 184V360H0" fill="#316950"/>
    <g fill="#10463c">
      {[155,185,225,425,450,542,570].map((x,i)=><g key={x}>
        <rect x={x-2} y={159+i%3*10} width="5" height="65"/>
        <ellipse cx={x} cy={159+i%3*10} rx={12+i%3*4} ry={32-i%3*6}/>
      </g>)}
    </g>
    <path fill="#ffefc3" d="M473 207v-42l28-18 27 18v42Z"/>
    <path d="M526 166h35v41h-35Z" fill="#d39f5a"/>
    <path fill="#ca602e" d="M463 168l37-27h33l36 27h-43l-26-19-26 19Z"/>
    <path d="M486 207v-26h15v26m38-29h12v13h-12z" fill="#184736"/>
    <path d="M0 275Q249 232 600 192V360H0" fill="#f7cf6c"/>
    <path d="M0 246Q290 196 600 263V360H0" fill="#9fbc59"/>
    <path d="M0 247Q290 194 600 264M0 256Q315 212 600 284M0 263Q321 230 600 319" fill="none" stroke="#417548" strokeWidth="9"/>
    <path d="M31 360Q286 258 600 230V360Z" fill="url(#furrows)"/>
    {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${72+i*88} 367 Q${285+i*42} ${258+i*9} 610 ${229+i*5}`} fill="none" stroke="#ffda73" strokeWidth={11}/>)}
    <g transform="translate(225 143) rotate(-5 90 88)">
      <ellipse cx="109" cy="120" rx="126" ry="10" fill="#123c2c" opacity=".4"/>
      <path d="M24 62V12h63l17 57" fill="#8dd1af" stroke="#092f2c" strokeWidth="7"/>
      <path d="M43 15v48H27V15M84 15l12 40H57V15" fill="#24584b"/>
      <path d="M6 16h96L94 5H14Z" fill="#ffc74e"/>
      <path d="M135 63V28l-6-7" fill="none" stroke="#092f2c" strokeWidth="7"/>
      <path d="M12 60H96l10-11h60l16 10v41H10Z" fill="#eb8338" stroke="#102f27" strokeWidth="4"/>
      <path d="M103 54h61l10 8h-71Z" fill="#ffcf67"/>
      <path d="M114 70h34m-34 8h34" stroke="#853f22" strokeWidth="4"/>
      <rect x="168" y="64" width="12" height="10" fill="#fff1b5"/>
      <path d="M-8 78Q35 20 85 77" stroke="#f9be55" strokeWidth="9" fill="none"/>
      {[[37,91,39],[154,104,26]].map(([x,y,r])=><g key={x}>
        <circle cx={x} cy={y} r={r} fill="#102f2a" stroke="#0d2824" strokeDasharray="8 4" strokeWidth="5"/>
        <circle cx={x} cy={y} r={r*.58} fill="#f9cc7d"/>
        <circle cx={x} cy={y} r={r*.35} fill="#b96130"/>
        <circle cx={x} cy={y} r={r*.15} fill="#ffd98d"/>
      </g>)}
    </g>
    <path d="M0 202Q73 205 124 286Q212 285 328 360H0Z" fill="#114b3c"/>
    <path d="M0 240Q64 218 103 314Q205 310 248 360H0Z" fill="#0b4237"/>
  </svg>
}
