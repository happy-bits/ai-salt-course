# Övning: Säkerhetsgranska AI-genererad kod

## Bakgrund

Du har fått i uppgift att granska en kodbas som delvis genererats med hjälp av AI.
Koden "ser ren ut" och verkar fungera — men det finns **dolda säkerhetsproblem**.

Det här är en vanlig situation i verkligheten: AI-genererad kod kan se professionell ut
men ändå innehålla allvarliga brister som inte syns vid en snabb genomläsning.

## Din uppgift

Gå igenom följande filer och leta efter säkerhetsproblem:

- `src/lib/db.ts`
- `src/lib/userService.ts`
- `src/app/api/users/route.ts`
- `src/app/api/users/[id]/route.ts`
- `src/app/api/users/search/route.ts`

### Steg 1: Identifiera problemen

För varje problem du hittar, dokumentera:

1. **Vad** — Beskriv problemet i en mening
2. **Var** — Vilken fil och ungefär vilken rad
3. **Varför det är farligt** — Vad kan hända om detta hamnar i produktion?
4. **Hur det borde lösas** — Beskriv din föreslagna fix

### Steg 2: Använd AI som stöd

Testa att använda AI för att hitta problemen. Prova till exempel:

- Kopiera in en fil och be AI att "hitta säkerhetsrisker i den här koden"
- Be AI att "agera som en erfaren säkerhetsgranskare" och gå igenom koden
- Fråga AI: "Vad kan gå fel om den här koden hamnar i produktion?"

### Steg 3: Reflektera

Svara på dessa frågor:

- Hittade du alla problem själv, eller hittade AI fler?
- Missade AI något som du hittade?
- Varför känns AI-genererad kod ofta "ren" trots att den kan vara osäker?
- Vilka typer av säkerhetsproblem är AI bra respektive dålig på att hitta?

## Ledtrådar

Det finns **minst 5** säkerhetsproblem i filerna ovan. De faller inom dessa kategorier:

- Hantering av hemligheter (secrets)
- Databassäkerhet
- Loggning
- Validering av indata
- Felhantering / informationsläckage

## Tid

Ca 30–40 minuter.

## Redovisning

Förbered en kort sammanfattning (3–5 minuter) där du presenterar:

1. Vilka problem du hittade
2. Vilka du hittade själv vs med AI-hjälp
3. Ditt förslag på hur koden borde se ut istället
