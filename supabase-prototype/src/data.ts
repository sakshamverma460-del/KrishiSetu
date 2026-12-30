export const centres=['Lucknow Mandi','Basti Mandi','Gorakhpur Mandi']
export const slots=['09:00','11:00','13:00','15:00']
export const crops=['Wheat','Paddy','Maize','Mustard']
export const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
export const token=(id:number)=>'KS-'+String(id).padStart(4,'0')
