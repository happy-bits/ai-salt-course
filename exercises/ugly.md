# Övning: Refaktorera utan att ändra beteende

## Bakgrund

Du har fått i uppgift att förbättra kodkvaliteten i filen `src/lib/helpers.ts`.
Koden fungerar — alla tester passerar — men den är svår att läsa, förstå och underhålla.

Din uppgift är att **refaktorera koden utan att ändra dess beteende**.
Det innebär att alla existerande tester ska fortsätta passera efter dina ändringar.

## Din uppgift

### Steg 1: Läs och förstå koden

Öppna `src/lib/helpers.ts` och försök förstå vad koden gör.

Svara på:

1. Hur många funktioner exporteras?
2. Vad gör `validateAndProcess`? Hur många olika saker hanterar den?
3. Vilka funktioner anropas från resten av appen?
4. Finns det kod som aldrig används?

Tips: Använd AI för att snabbt förstå koden:

- "Förklara vad den här funktionen gör, steg för steg"
- "Vilka ansvarsområden har den här funktionen?"

### Steg 2: Identifiera problemen

Gå igenom koden och leta efter dessa typer av problem:

- **God function** — en funktion som gör för många saker
- **Magiska tal** — siffror utan förklaring (t.ex. `86400000`)
- **Kedjor av ternary-operatorer** — svårlästa villkor
- **Upprepade strängoperationer** — samma sak görs på flera ställen
- **Dåliga variabelnamn** — `d`, `x`, `tmp`, `str`, `arr`, `res`
- **Inkonsekvent namngivning** — `fmt_date` vs `formatUserDisplayName`
- **Redundant kod** — villkor som alltid är sanna, onödiga kontroller
- **Död kod** — funktionalitet som aldrig anropas

Gör en lista med allt du hittar.

### Steg 3: Planera refaktoreringen

Innan du ändrar något — gör en plan:

1. Vilka ändringar vill du göra?
2. I vilken ordning?
3. Hur verifierar du att beteendet inte ändras?

Kör testerna innan du börjar:

```bash
npm test
```

Notera antalet tester som passerar — det ska vara samma efteråt.

### Steg 4: Refaktorera

Gör ändringarna steg för steg. Kör testerna efter varje steg.

Förslag på refaktorering:

- Bryt ut `validateAndProcess` till separata, namngivna funktioner
- Ersätt magiska tal med namngivna konstanter
- Ersätt ternary-kedjor med `switch`-satser eller tydliga `if/else`
- Ge variabler beskrivande namn
- Ta bort död kod
- Använd konsekvent namngivning

### Steg 5: Använd AI som stöd

Testa att ge AI den fula koden och be om hjälp:

- "Föreslå en refaktorering av den här funktionen utan att ändra beteende"
- "Vilka code smells finns i den här koden?"
- "Ge bättre variabelnamn för den här funktionen"

**Viktigt**: Granska alltid AI:s förslag innan du applicerar dem.
Fråga dig: ändrar det här beteendet, eller bara strukturen?

## Reflektionsfrågor

1. Hur märker du om AI "förbättrar" något på ett sätt som faktiskt ändrar logiken?
2. Vilka av problemen var svårast att se vid en snabb genomläsning?
3. Varför är det viktigt att ha tester innan man refaktorerar?
4. Vad hade hänt om du refaktorerade utan att kunna köra testerna?

## Bonusuppgifter

- Be AI att skriva **bättre funktionsnamn** för varje exporterad funktion
- Be AI att ersätta kommentarer med **self-explanatory code**
- Kör testerna — om de failar, var det AI:s refaktorering som ändrade beteendet?

## Tid

Ca 30–40 minuter.

## Redovisning

Presentera (3–5 minuter):

1. Vilka problem du hittade i koden
2. Vilka ändringar du gjorde och i vilken ordning
3. Något som AI föreslog som du *inte* använde — och varför
