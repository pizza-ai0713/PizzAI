# Istruzioni Progetto: Indice della Pizza Italiana

## Regole Fondamentali delle Skill
- **Invoca sempre la `front-end design skill`** prima di generare qualsiasi codice front-end in ogni sessione [1, 2]. 
- Utilizza questa skill per garantire un design moderno, animazioni fluide e un'interfaccia professionale, evitando l'estetica standard delle IA [2, 3].

## Fonte di Verità e Branding
- **Contenuti:** Tutti i testi, la missione aziendale, i prezzi e le descrizioni delle pizzerie devono essere estratti esclusivamente dai file nella cartella `brand_assets` [4-6].
- **Identità Visiva:** Usa il logo @Logo pizzAI.png e segui i colori e la tipografia definiti nel business plan o nelle linee guida del brand [4, 7].
- **No AI Vibe:** NON usare mai il colore Indigo/Purple predefinito di Tailwind (es. `indigo-500`). Usa una palette personalizzata basata sul brand (es. rosso pomodoro, bianco farina, verde basilico) per evitare che il sito sembri generico [8, 9].

## Workflow Visivo (Screenshot Loop)
- Usa **Puppeteer** per scattare screenshot del sito in esecuzione su localhost [10].
- Esegui una revisione visiva in due passaggi: confronta lo screenshot del lavoro attuale con il layout di riferimento (Guinndex.ai) per correggere allineamenti, spaziature e font finché non sono professionali [10, 11].
- Rinomina gli screenshot in modo descrittivo (es. `hero_pizza_v1.png`) per monitorare meglio i progressi visivi [12].

## Framework di Sviluppo (ANF)
- **Assemble (Assembla):** Integra componenti moderni e di alta qualità (es. da `21st.dev`) per la mappa, le card delle pizzerie e le sezioni di ricerca [13, 14].
- **Normalize (Normalizza):** Assicurati che ogni componente aggiunto sia stilisticamente coerente con i font e i colori definiti nel business plan [15].
- **Fill (Riempi):** Popola le sezioni con i dati reali delle pizzerie e i contenuti del business plan, evitando dati fittizi o segnaposti [5, 6].

## Regole Tecniche e Deployment
- **Tecnologia:** Sviluppa il sito utilizzando il framework **Astro** [16, 17].
- **Ambiente:** Testa ogni modifica esclusivamente su **LocalHost** prima di procedere [18, 19].
- **Salvataggio:** Esegui un commit Git per ogni modifica andata a buon fine per garantire il controllo delle versioni [20-22].
- **Pubblicazione:** Non eseguire il "push" su GitHub o il deploy su Vercel senza una richiesta esplicita [19, 20].