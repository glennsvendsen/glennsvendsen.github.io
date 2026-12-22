// Plakatene. "egen" er dine egne bilder i posters/egne/. Mangler filen, brukes "reserve", som er laget for denne siden.
const u=p=>new URL('../posters/'+p,import.meta.url).href;
export const POSTERS={
 cindy:{egen:u('egne/cindy.jpg'),reserve:u('autumn.jpg')},
 burton1:{egen:u('egne/burton-1988.jpg'),reserve:u('snow.jpg')},
 burton2:{egen:u('egne/burton-air.jpg'),reserve:u('halfpipe.jpg')},
 nas:{egen:u('egne/nas.jpg'),reserve:u('nas.jpg')},
 hyperstate:{egen:u('egne/hyperstate.jpg')}
};
