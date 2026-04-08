# Övning: Skriv tester som faktiskt fångar fel

## Bakgrund

Projektet har en testfil (`tests/userService.test.ts`) med 18 tester som alla passerar.
Det kan verka som att koden är väl testad — men det är den inte.

Testerna täcker bara det som brukar kallas **happy path**: det som händer när allt
fungerar som förväntat. Det saknas tester för:

- Vad händer vid felaktig indata?
- Vad händer vid gränsvärden (tom lista, max längd, etc.)?
- Vad händer vid edge cases (duplicerade e-postadresser, obefintliga användare)?
- Testar testerna verkligen *beteendet* eller bara *implementationen*?

## Din uppgift

### Steg 1: Analysera de befintliga testerna

Öppna `tests/userService.test.ts` och svara på:

1. Vilka funktioner testas?
2. Vilka scenarion saknas helt?
3. Finns det tester som testar **implementation** istället för **beteende**?
   (Ledtråd: att testa vilken datatyp en kolumn har i databasen testar inte appens beteende)
4. Vad händer om någon introducerar en bugg — skulle dessa tester fånga det?

### Steg 2: Identifiera vad som saknas

Använd AI för att hjälpa dig. Testa till exempel:

- "Vilka edge cases saknas i dessa tester?"
- "Vilka buggar kan ta sig igenom den här testsuiten?"
- "Föreslå tester som testar beteende istället för implementation"

Gör en lista med **minst 10 testfall** som borde finnas men som saknas.
Tänk i dessa kategorier:

- **Felaktig indata** — vad händer med tomt namn, ogiltig e-post, okänd roll?
- **Gränsvärden** — vad händer med tom lista, sida 0, sida bortom max?
- **Edge cases** — duplicerad e-post, uppdatera obefintlig användare, radera redan raderad?
- **Felhantering** — kastar funktionerna rätt fel? Returnerar de null/false korrekt?
- **Beteende vs implementation** — testar vi *vad* koden gör, eller *hur* den gör det?

### Steg 3: Skriv testerna

Implementera dina nya testfall. Kör testerna med:

```bash
npm test
```

Sikta på att gå från 18 tester till **minst 40**.

Tips för bra tester:

- Varje test ska testa **en sak**
- Testnamnet ska beskriva det förväntade **beteendet**, inte implementationen
- Tänk: "om någon ändrar koden och bryter den, fångar mitt test det?"

### Steg 4: Fråga AI om dina tester

När du skrivit klart, be AI att granska:

- "Vilka buggar kan fortfarande ta sig igenom mina tester?"
- "Finns det edge cases jag har missat?"
- "Testar jag beteende eller implementation?"

## Reflektionsfrågor

1. Varför skriver AI ofta tester som bara testar happy path?
2. Vad är skillnaden mellan att testa implementation och beteende?
   Ge ett konkret exempel från den här koden.
3. Kan du lita på att AI-genererade tester ger tillräcklig kvalitetssäkring?
4. Hur kan du använda AI som stöd för att skriva *bättre* tester,
   utan att outsourca hela ansvaret?

## Bonus

Fråga AI:

> "Vilka tester i den befintliga filen testar implementation istället för beteende?
> Hur borde de skrivas om?"

Jämför AI:s svar med din egen analys.

## Tid

Ca 45–60 minuter.

## Redovisning

Visa:

1. Din lista med saknade testfall (steg 2)
2. De tester du implementerat (steg 3)
3. Vad AI hittade vs vad du hittade själv
