export const PHOTO_STEPS=[
 {key:'espacio',title:'El espacio completo',text:'Toma una foto desde una esquina donde se vea toda el área libre. Anota el ancho y el largo disponibles.',label:'Ancho y largo libres',art:'room'},
 {key:'altura',title:'La altura libre',text:'Si es interior, muestra techo, vigas y lámparas. En exterior, incluye ramas o cables sobre el área. Indica la altura libre que conoces.',label:'Techo y obstáculos superiores',art:'height'},
 {key:'acceso',title:'Por dónde entramos',text:'Muestra el camino desde el estacionamiento hasta el montaje: puerta o portón, pasillos y escalones si los hay. Anota el ancho del paso más estrecho.',label:'Puertas, pasillos y escalones',art:'entry'},
 {key:'suelo',title:'El suelo y el enchufe',text:'Muéstranos el suelo y avisa si está húmedo o hay árboles que goteen sobre el área. Si eliges un inflable, fotografía el punto eléctrico e indica la distancia al montaje.',label:'Superficie y punto eléctrico',art:'ground'}
];
export function photoChecklist(){return 'Fotos para revisar mi celebración con ALMA Kids:\n'+PHOTO_STEPS.map((step,i)=>`${i+1}. ${step.title}: ${step.text}`).join('\n')+'\nAdemás: fecha, comuna y juegos que me interesan. Si no tengo una medida, la dejo por confirmar. Puedo acompañar las fotos con un video panorámico del lugar.';}
