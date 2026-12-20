"use strict";
/**
 * Languages: Spanish, Portuguese (Brazil) and Haitian Creole for the home screen, My day and My tools.
 * English stays the source. Text on screen is swapped by exact match (or a short pattern) as it appears,
 * so the rest of the app is unchanged. Stories stay in English for now. Translations need native-speaker review.
 */
const practiceLanguage = (() => {
  const LANGS = [["en", "English", "en-US"], ["es", "Español", "es-US"], ["pt", "Português", "pt-BR"], ["ht", "Kreyòl ayisyen", "ht-HT"]];
  const KEY = "practiceworld.language";
  // English | Español | Português | Kreyòl ayisyen
  const table = `
Quiet space|Espacio tranquilo|Espaço tranquilo|Espas trankil
Larger text|Texto más grande|Texto maior|Tèks pi gwo
Start with audio|Empezar con audio|Começar com áudio|Kòmanse ak odyo
Choose a scenario|Elegir una situación|Escolher uma situação|Chwazi yon sitiyasyon
Pause practice|Pausar la práctica|Pausar a prática|Fè yon poz nan pratik la
Open communication tools|Abrir herramientas de comunicación|Abrir ferramentas de comunicação|Louvri zouti kominikasyon yo
Play preferences|Preferencias|Preferências|Preferans yo
Practice at your own pace.|Practica a tu propio ritmo.|Pratique no seu próprio ritmo.|Pratike nan pwòp vitès ou.
Choose a practice experience|Elige una práctica|Escolha uma prática|Chwazi yon pratik
Home|Inicio|Início|Akèy
Places|Lugares|Lugares|Kote yo
Play|Jugar|Jogar|Jwe
Skills|Habilidades|Habilidades|Konpetans
Staff|Personal|Equipe|Anplwaye
All activities|Todas las actividades|Todas as atividades|Tout aktivite yo
Now|Ahora|Agora|Kounye a
Next|Después|Depois|Apre
Show steps|Ver los pasos|Ver os passos|Wè etap yo
Help|Ayuda|Ajuda|Èd
Talk|Hablar|Falar|Pale
Calm|Calma|Calma|Kalm
See my whole day|Ver todo mi día|Ver meu dia inteiro|Wè tout jounen mwen
My tools|Mis herramientas|Minhas ferramentas|Zouti mwen yo
Welcome to PracticeWorld|Bienvenido a PracticeWorld|Bem-vindo ao PracticeWorld|Byenveni nan PracticeWorld
What would you like to do?|¿Qué te gustaría hacer?|O que você gostaria de fazer?|Kisa ou ta renmen fè?
Practice real situations|Practicar situaciones reales|Praticar situações reais|Pratike sitiyasyon reyèl
Social · Education · Work|Social · Educación · Trabajo|Social · Educação · Trabalho|Sosyal · Edikasyon · Travay
Work and community skills|Habilidades para el trabajo y la comunidad|Habilidades de trabalho e comunidade|Konpetans pou travay ak kominote
Jobs · Money · Safety|Empleos · Dinero · Seguridad|Empregos · Dinheiro · Segurança|Travay · Lajan · Sekirite
Start playing|Empezar a jugar|Começar a jogar|Kòmanse jwe
Explore the town|Explorar el pueblo|Explorar a cidade|Eksplore vil la
My day|Mi día|Meu dia|Jounen mwen
Customize my avatar|Personalizar mi avatar|Personalizar meu avatar|Pèsonalize avata mwen
Where would you like to go?|¿Adónde te gustaría ir?|Aonde você gostaria de ir?|Ki kote ou ta renmen ale?
Choose a game|Elige un juego|Escolha um jogo|Chwazi yon jwèt
What would you like to learn?|¿Qué te gustaría aprender?|O que você gostaria de aprender?|Kisa ou ta renmen aprann?
Staff training and practice|Capacitación y práctica para el personal|Treinamento e prática da equipe|Fòmasyon ak pratik pou anplwaye yo
Tools for work and life|Herramientas para el trabajo y la vida|Ferramentas para o trabalho e a vida|Zouti pou travay ak lavi
Interview studio|Estudio de entrevistas|Estúdio de entrevistas|Estidyo entèvyou
Money practice|Práctica con dinero|Prática com dinheiro|Pratik ak lajan
Travel training|Aprender a viajar|Aprender a se locomover|Aprann vwayaje
My meeting|Mi reunión|Minha reunião|Reyinyon mwen
How do they feel?|¿Cómo se sienten?|Como eles se sentem?|Kijan yo santi yo?
Staff academy|Academia del personal|Academia da equipe|Akademi anplwaye
Staff lessons|Lecciones para el personal|Aulas para a equipe|Leson pou anplwaye
Staff practice|Práctica del personal|Prática da equipe|Pratik anplwaye
Schedule|Horario|Agenda|Orè
First / Then|Primero / Después|Primeiro / Depois|Premye / Apre
One at a time|Uno a la vez|Um de cada vez|Youn alafwa
Done|Hecho|Feito|Fini
Undo|Deshacer|Desfazer|Defèt
Later|Más tarde|Mais tarde|Pita
Practice this|Practicar esto|Praticar isto|Pratike sa a
Change my day|Cambiar mi día|Mudar meu dia|Chanje jounen mwen
Print my day|Imprimir mi día|Imprimir meu dia|Enprime jounen mwen
First|Primero|Primeiro|Premye
Then|Después|Depois|Apre
Next step|Siguiente paso|Próximo passo|Pwochen etap
I finished the steps|Terminé los pasos|Terminei os passos|Mwen fini etap yo
Yes, mark it done|Sí, marcar como hecho|Sim, marcar como feito|Wi, make l fini
Not yet|Todavía no|Ainda não|Poko
Read aloud|Leer en voz alta|Ler em voz alta|Li awotvwa
Stop reading|Dejar de leer|Parar de ler|Sispann li
See all steps|Ver todos los pasos|Ver todos os passos|Wè tout etap yo
Print these steps|Imprimir estos pasos|Imprimir estes passos|Enprime etap sa yo
Stop for now|Parar por ahora|Parar por enquanto|Kanpe pou kounye a
Back to My day|Volver a Mi día|Voltar para Meu dia|Retounen nan Jounen mwen
Back up or move my data|Copiar o mover mis datos|Copiar ou mover meus dados|Fè kopi oswa deplase done mwen yo
Get dressed|Vestirme|Me vestir|Abiye m
Put on clothes for the day.|Ponerme la ropa del día.|Colocar a roupa do dia.|Mete rad pou jounen an.
Choose a shirt|Elegir una camisa|Escolher uma camisa|Chwazi yon chemiz
Put on pants|Ponerme los pantalones|Vestir a calça|Mete pantalon
Put on socks|Ponerme los calcetines|Colocar as meias|Mete chosèt
Put on shoes|Ponerme los zapatos|Calçar os sapatos|Mete soulye
Check the mirror|Mirarme en el espejo|Olhar no espelho|Gade nan glas la
Breakfast|Desayuno|Café da manhã|Manje maten
Eat the morning meal.|Comer la comida de la mañana.|Comer a refeição da manhã.|Manje manje maten an.
Sit at the table|Sentarme a la mesa|Sentar à mesa|Chita bò tab la
Get my food|Servir mi comida|Pegar minha comida|Pran manje mwen
Use a spoon or fork|Usar una cuchara o un tenedor|Usar uma colher ou um garfo|Sèvi ak yon kiyè oswa yon fouchèt
Eat|Comer|Comer|Manje
Clean up|Limpiar|Limpar|Netwaye
Brush teeth|Cepillarme los dientes|Escovar os dentes|Bwose dan
Clean my teeth with a toothbrush and toothpaste.|Limpiar mis dientes con cepillo y pasta.|Limpar os dentes com escova e pasta.|Netwaye dan m ak yon bwòs ak pat dan.
Get my toothbrush|Tomar mi cepillo de dientes|Pegar minha escova de dentes|Pran bwòs dan mwen
Add toothpaste|Poner pasta de dientes|Colocar pasta de dente|Mete pat dan
Brush top teeth|Cepillar los dientes de arriba|Escovar os dentes de cima|Bwose dan anwo yo
Brush bottom teeth|Cepillar los dientes de abajo|Escovar os dentes de baixo|Bwose dan anba yo
Rinse and spit|Enjuagar y escupir|Enxaguar e cuspir|Rense epi krache
Take the bus|Tomar el autobús|Pegar o ônibus|Pran bis la
Ride the bus to where I am going.|Ir en autobús adonde voy.|Ir de ônibus para onde vou.|Pran bis pou m ale kote m prale a.
Check the bus time|Revisar la hora del autobús|Ver o horário do ônibus|Tcheke lè bis la
Walk to the bus stop|Caminar a la parada|Andar até o ponto de ônibus|Mache al arè bis la
Check the bus number|Revisar el número del autobús|Ver o número do ônibus|Tcheke nimewo bis la
Pay or show my pass|Pagar o mostrar mi pase|Pagar ou mostrar meu passe|Peye oswa montre kat mwen
Ring the bell for my stop|Tocar el timbre para mi parada|Tocar a campainha no meu ponto|Sonnen klòch la pou arè mwen
Lunch|Almuerzo|Almoço|Manje midi
Eat the midday meal.|Comer la comida del mediodía.|Comer a refeição do meio-dia.|Manje manje midi an.
Wash my hands|Lavarme las manos|Lavar as mãos|Lave men m
Get my lunch|Tomar mi almuerzo|Pegar meu almoço|Pran manje midi mwen
Sit down to eat|Sentarme a comer|Sentar para comer|Chita pou manje
Do laundry|Lavar la ropa|Lavar roupa|Lave rad
Wash, dry and put away clothes.|Lavar, secar y guardar la ropa.|Lavar, secar e guardar as roupas.|Lave, seche epi ranje rad.
Sort light and dark clothes|Separar la ropa clara y oscura|Separar roupas claras e escuras|Separe rad klè ak rad fonse
Put clothes and soap in the washer|Poner la ropa y el jabón en la lavadora|Colocar a roupa e o sabão na máquina|Mete rad ak savon nan machin lave a
Start the washer|Encender la lavadora|Ligar a máquina de lavar|Limen machin lave a
Move clothes to the dryer|Pasar la ropa a la secadora|Passar a roupa para a secadora|Mete rad yo nan machin seche a
Fold and put away|Doblar y guardar|Dobrar e guardar|Pliye epi ranje
Free time|Tiempo libre|Tempo livre|Tan lib
Do something I enjoy.|Hacer algo que me gusta.|Fazer algo de que gosto.|Fè yon bagay mwen renmen.
Choose what I want to do|Elegir lo que quiero hacer|Escolher o que quero fazer|Chwazi sa m vle fè
Enjoy it|Disfrutarlo|Aproveitar|Pran plezi
Check the time|Mirar la hora|Ver a hora|Gade lè a
Put things away|Guardar las cosas|Guardar as coisas|Ranje bagay yo
Get ready for bed|Prepararme para dormir|Me preparar para dormir|Prepare m pou m dòmi
Wind down for sleep.|Relajarme para dormir.|Relaxar para dormir.|Detann mwen pou m dòmi.
Wash up|Lavarme|Me lavar|Lave kò m
Put on pajamas|Ponerme el pijama|Vestir o pijama|Mete pijama
Charge my phone|Cargar mi teléfono|Carregar meu celular|Chaje telefòn mwen
Turn off the light|Apagar la luz|Apagar a luz|Etenn limyè a
Morning|Mañana|Manhã|Maten
Home and chores|Casa y tareas|Casa e tarefas|Kay ak travay kay
Meals|Comidas|Refeições|Repa
Work and program|Trabajo y programa|Trabalho e programa|Travay ak pwogram
Out in the community|En la comunidad|Na comunidade|Nan kominote a
Health and calm|Salud y calma|Saúde e calma|Sante ak kalm
Evening and free time|Noche y tiempo libre|Noite e tempo livre|Aswè ak tan lib
Yes / No|Sí / No|Sim / Não|Wi / Non
What hurts|Qué me duele|O que dói|Kisa ki fè m mal
How I feel|Cómo me siento|Como me sinto|Kijan m santi m
I'm stuck|Estoy atascado|Estou travado|Mwen bloke
Change my plan|Cambiar mi plan|Mudar meu plano|Chanje plan mwen
Break plan|Plan de descanso|Plano de pausa|Plan poz
Choice wheel|Ruleta de opciones|Roleta de escolhas|Wou chwa
Check in|¿Cómo estoy?|Como estou?|Kijan m ye?
About me|Sobre mí|Sobre mim|Konsènan mwen
My goals|Mis metas|Minhas metas|Objektif mwen yo
Yes|Sí|Sim|Wi
No|No|Não|Non
Maybe|Tal vez|Talvez|Petèt
I don't know|No sé|Não sei|Mwen pa konnen
Ask me later|Pregúntame más tarde|Pergunte mais tarde|Mande m pita
I need more time|Necesito más tiempo|Preciso de mais tempo|Mwen bezwen plis tan
Say it again|Dilo otra vez|Diga de novo|Di l ankò
Show me|Muéstrame|Mostre para mim|Montre m
Happy|Feliz|Feliz|Kontan
Sad|Triste|Triste|Tris
Mad|Enojado|Bravo|Fache
Worried|Preocupado|Preocupado|Enkyete
Confused|Confundido|Confuso|Konfonn
Tired|Cansado|Cansado|Fatige
Sick|Enfermo|Doente|Malad
Excited|Emocionado|Animado|Eksite
A little|Un poco|Um pouco|Yon ti kras
Medium|Mediano|Médio|Mwayen
A lot|Mucho|Muito|Anpil
Too much|Demasiado|Demais|Twòp
Head|Cabeza|Cabeça|Tèt
Ear|Oído|Ouvido|Zòrèy
Mouth / teeth|Boca / dientes|Boca / dentes|Bouch / dan
Throat|Garganta|Garganta|Gòj
Stomach|Estómago|Estômago|Vant
Chest|Pecho|Peito|Pwatrin
Arm / hand|Brazo / mano|Braço / mão|Bra / men
Leg / foot|Pierna / pie|Perna / pé|Janm / pye
Skin|Piel|Pele|Po
Hurts|Duele|Dói|Fè mal
Sharp|Punzante|Pontada|Pike
Sore|Adolorido|Dolorido|Fè ti mal
Burns|Arde|Arde|Boule
Itchy|Pica|Coça|Grate
Too hot|Demasiado caliente|Quente demais|Twò cho
Too cold|Demasiado frío|Frio demais|Twò frèt
Numb|Adormecido|Dormente|Angoudi
Emergency|Emergencia|Emergência|Ijans
Breathing|Respirar|Respirar|Respire
Music|Música|Música|Mizik
Quiet|Silencio|Silêncio|Silans
Sensory item|Objeto sensorial|Objeto sensorial|Objè sansoryèl
Walk|Caminar|Caminhar|Mache
Water|Agua|Água|Dlo
Great|Muy bien|Ótimo|Trè byen
Okay|Bien|Bem|Byen
Not so good|No muy bien|Não muito bem|Pa twò byen
I need help|Necesito ayuda|Preciso de ajuda|Mwen bezwen èd
High energy|Mucha energía|Muita energia|Anpil enèji
Okay energy|Energía normal|Energia normal|Enèji nòmal
Low energy|Poca energía|Pouca energia|Ti kras enèji
Nothing right now|Nada por ahora|Nada agora|Anyen pou kounye a
A break|Un descanso|Uma pausa|Yon poz
A drink|Algo de beber|Uma bebida|Yon bagay pou m bwè
The bathroom|El baño|O banheiro|Twalèt la
Somewhere quiet|Un lugar tranquilo|Um lugar tranquilo|Yon kote trankil
I don't know what to do|No sé qué hacer|Não sei o que fazer|Mwen pa konn kisa pou m fè
I don't know where to start|No sé por dónde empezar|Não sei por onde começar|Mwen pa konn kote pou m kòmanse
It feels too hard|Me parece muy difícil|Parece difícil demais|Li sanble twò difisil
I need materials|Necesito materiales|Preciso de materiais|Mwen bezwen materyèl
I need a break|Necesito un descanso|Preciso de uma pausa|Mwen bezwen yon poz
Show me the first step|Muéstrame el primer paso|Mostre o primeiro passo|Montre m premye etap la
Make it smaller|Hazlo más pequeño|Deixe menor|Fè l pi piti
Show me how|Muéstrame cómo|Mostre como|Montre m kijan
Start a timer|Poner un temporizador|Ligar um timer|Mete yon revèy
Give me choices|Dame opciones|Me dê opções|Ban m chwa
Try later|Intentar más tarde|Tentar mais tarde|Eseye pita
Move this later|Hacer esto más tarde|Fazer isso depois|Fè sa pita
Break first|Descanso primero|Pausa primeiro|Poz anvan
Choose something different|Elegir otra cosa|Escolher outra coisa|Chwazi yon lòt bagay
Skip this today|Saltar esto hoy|Pular isso hoje|Sote sa jodi a
More time|Más tiempo|Mais tempo|Plis tan
Talk with staff|Hablar con el personal|Falar com a equipe|Pale ak anplwaye a
Things I like|Cosas que me gustan|Coisas de que gosto|Bagay mwen renmen
What helps me|Lo que me ayuda|O que me ajuda|Sa k ede m
Things that are hard|Cosas que son difíciles|Coisas que são difíceis|Bagay ki difisil
How I ask for help|Cómo pido ayuda|Como peço ajuda|Kijan m mande èd
How I say yes or no|Cómo digo sí o no|Como digo sim ou não|Kijan m di wi oswa non
My break choices|Mis opciones de descanso|Minhas opções de pausa|Chwa poz mwen yo
My safe people|Mis personas de confianza|Minhas pessoas de confiança|Moun mwen fè konfyans yo
My sensory tools|Mis herramientas sensoriales|Minhas ferramentas sensoriais|Zouti sansoryèl mwen yo
Save About me|Guardar Sobre mí|Salvar Sobre mim|Sove Konsènan mwen
Read About me aloud|Leer Sobre mí en voz alta|Ler Sobre mim em voz alta|Li Konsènan mwen awotvwa
Print About me|Imprimir Sobre mí|Imprimir Sobre mim|Enprime Konsènan mwen
Delete About me|Borrar Sobre mí|Apagar Sobre mim|Efase Konsènan mwen
Start my break|Empezar mi descanso|Começar minha pausa|Kòmanse poz mwen
Add 2 minutes|Agregar 2 minutos|Adicionar 2 minutos|Ajoute 2 minit
End my break|Terminar mi descanso|Terminar minha pausa|Fini poz mwen
I'm ready|Estoy listo|Estou pronto|Mwen pare
Spin the wheel|Girar la ruleta|Girar a roleta|Vire wou a
Change the choices|Cambiar las opciones|Mudar as opções|Chanje chwa yo
Save choices|Guardar opciones|Salvar opções|Sove chwa yo
New goal|Nueva meta|Nova meta|Nouvo objektif
Add goal|Agregar meta|Adicionar meta|Ajoute objektif
Saved in this browser.|Guardado en este navegador.|Salvo neste navegador.|Sove nan navigatè sa a.
Language|Idioma|Idioma|Lang`;
  const words = new Map(table.trim().split("\n").map(line => { const [en, ...rest] = line.split("|"); return [en, rest]; }));
  const patterns = [
    [/^Step (\d+) of (\d+)$/, ["Paso $1 de $2", "Passo $1 de $2", "Etap $1 sou $2"]],
    [/^Show steps for (.+)$/, ["Ver los pasos: $1", "Ver os passos: $1", "Wè etap yo: $1"]],
    [/^Talk to (.+)$/, ["Hablar con $1", "Falar com $1", "Pale ak $1"]],
    [/^Mark (.+) done\?$/, ["¿Marcar como hecho: $1?", "Marcar como feito: $1?", "Make l fini: $1?"]],
    [/^You are at (.+)\.$/, ["Estás en: $1.", "Você está em: $1.", "Ou la: $1."]]
  ];
  let lang = "en";
  try { const saved = localStorage.getItem(KEY); if (LANGS.some(([code]) => code === saved)) lang = saved; } catch { /* default English */ }
  const column = () => ({ es: 0, pt: 1, ht: 2 })[lang];
  /** Translate one string, or return null when there is no translation. */
  function translate(text) {
    if (lang === "en" || typeof text !== "string") return null;
    const core = text.trim();
    if (!core) return null;
    const hit = words.get(core);
    if (hit) return text.replace(core, hit[column()]);
    for (const [re, out] of patterns) {
      const m = core.match(re);
      if (m) return text.replace(core, out[column()].replace(/\$(\d)/g, (_, i) => (words.get(m[i]) || [])[column()] || m[i]));
    }
    return null;
  }
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "OPTION"]);
  function apply(root) {
    if (lang === "en" || !root) return;
    if (root.nodeType === 3) { const t = translate(root.nodeValue); if (t !== null) root.nodeValue = t; return; }
    if (root.nodeType !== 1 || SKIP.has(root.tagName)) return;
    for (const attr of ["aria-label", "placeholder", "title"]) { const v = root.getAttribute(attr); const t = v && translate(v); if (t) root.setAttribute(attr, t); }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === 1) {
        if (SKIP.has(node.tagName)) continue;
        for (const attr of ["aria-label", "placeholder", "title"]) { const v = node.getAttribute(attr); const t = v && translate(v); if (t) node.setAttribute(attr, t); }
      } else if (!SKIP.has(node.parentNode?.tagName)) { const t = translate(node.nodeValue); if (t !== null) node.nodeValue = t; }
    }
  }
  function start() {
    const info = LANGS.find(([code]) => code === lang);
    document.documentElement.lang = info[2].slice(0, 2);
    if (lang === "en") return;
    apply(document.body);
    new MutationObserver(list => { for (const m of list) for (const node of m.addedNodes) apply(node); })
      .observe(document.body, { childList: true, subtree: true });
  }
  /** Choose a language, save it and reload so every screen starts fresh in that language. */
  function set(code) {
    if (!LANGS.some(([c]) => c === code)) return;
    try { localStorage.setItem(KEY, code); } catch { /* not saved */ }
    location.reload();
  }
  return { LANGS, current: () => lang, speechLang: () => LANGS.find(([c]) => c === lang)[2], translate, apply, start, set, size: () => words.size };
})();
if (typeof module === "object" && module.exports) module.exports = practiceLanguage;
globalThis.practiceLanguage = practiceLanguage;
if (typeof document !== "undefined" && typeof module === "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => practiceLanguage.start(), { once: true });
  else practiceLanguage.start();
}
