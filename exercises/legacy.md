# Övning: Förstå legacy-kod med AI-hjälp

## Bakgrund

Du har precis börjat jobba på ett nytt team och fått i uppgift att sätta dig in i
en befintlig kodbas — en user management-applikation.

Ingen i teamet som skrev koden jobbar kvar. Det finns inga kommentarer och
dokumentationen är bristfällig. Din uppgift är att förstå systemet tillräckligt bra
för att kunna börja göra ändringar.

Det här är en vanlig situation för utvecklare. AI kan hjälpa dig förstå snabbare —
men det är fortfarande **du** som måste förstå.

## Din uppgift

### Steg 1: Orientera dig i kodbasen (10 min)

Börja med att bilda dig en övergripande bild. Öppna och titta snabbt på:

- `src/lib/userService.ts` — affärslogik
- `src/lib/helpers.ts` — hjälpfunktioner
- `src/lib/db.ts` — databashantering
- `src/app/api/users/route.ts` — API-route (lista + skapa)
- `src/app/api/users/[id]/route.ts` — API-route (enskild användare)
- `src/app/api/users/search/route.ts` — API-route (sök)
- `src/types/index.ts` — TypeScript-typer

Svara på:

1. Vilka teknologier används?
2. Vad verkar applikationen göra?
3. Vilken fil är störst/mest komplex?

### Steg 2: Förstå den centrala logiken (15 min)

Fokusera på `src/lib/userService.ts`. Det är den viktigaste filen.

Använd AI för att förstå koden. Testa dessa prompts:

- "Förklara vad den här filen gör. Vilka operationer stöds?"
- "Beskriv funktionen `proc()` steg för steg. Vad gör varje `mode`?"
- "Vilka databasfrågor körs? Kan du lista alla SQL-queries?"
- "Rita ett flödesschema över hur data flödar genom den här koden"

Skriv ned dina svar.

### Steg 3: Kartlägg dataflödet (10 min)

Spåra hur en request flödar genom systemet. Välj ett scenario, t.ex.:
"En användare listar alla aktiva användare".

Beskriv:

1. Vilken URL anropas?
2. Vilken route-handler tar emot requesten?
3. Vilken funktion i `userService.ts` anropas?
4. Vilken SQL-query körs?
5. Hur transformeras data innan den skickas tillbaka?

Be AI om hjälp: "Spåra vad som händer när man anropar GET /api/users?status=active"

### Steg 4: Identifiera teknisk skuld (10 min)

Nu när du förstår koden — identifiera problem. Skriv ned:

1. **Vilka centrala komponenter finns?** (Beskriv i 1-2 meningar per komponent)
2. **Var finns teknisk skuld?** (Dålig namngivning, blandade ansvar, etc.)
3. **Vilka frågor skulle du ställa till teamet** innan du ändrar något?
4. **Vilken ändring skulle du rekommendera först?**

Använd AI: "Vilka code smells finns i den här koden? Prioritera de viktigaste."

### Steg 5: Skriv en "developer onboarding note" (10 min)

Producera ett kort dokument (max 1 sida) som du skulle kunna ge till nästa
person som börjar i teamet. Det ska innehålla:

- **Systemöversikt** — vad appen gör och hur den är uppbyggd
- **Nyckelrisker** — vad man bör vara försiktig med
- **Oklarheter** — saker som behöver undersökas vidare
- **Rekommenderad första ändring** — var du skulle börja förbättra

## Tips

- Kopiera inte hela filer till AI på en gång. Börja med en funktion i taget.
- Fråga AI om att förklara på **din nivå** — det är okej att be om enklare förklaringar.
- Lita inte blint på AI:s förklaringar. Verifiera genom att läsa koden själv.
- Det går att starta appen med `npm run dev` och testa endpoints i terminalen:

```bash
# Lista användare
curl 'http://localhost:3000/api/users?page=1&limit=5'

# Hämta en användare
curl 'http://localhost:3000/api/users/1'

# Sök
curl 'http://localhost:3000/api/users/search?q=alice'
```

## Reflektionsfrågor

1. Hur mycket förstod du innan du använde AI vs efter?
2. Gav AI korrekta förklaringar, eller behövde du korrigera något?
3. Vad var svårast att förstå — koden i sig, eller hur delarna hänger ihop?
4. Hur kan AI hjälpa dig **lära** istället för bara ge svar?

## Tid

Ca 45–55 minuter.

## Redovisning

Presentera din "developer onboarding note" (3-5 min):

1. Systemöversikt
2. Nyckelrisker
3. Oklarheter
4. Rekommenderad första ändring
