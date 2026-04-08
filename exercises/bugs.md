# Övning: Hitta och fixa buggar med AI

## Bakgrund

Du har fått tillgång till en user management-app som "i princip fungerar".
Användarna har dock rapporterat tre problem:

1. **"Första sidan visar fel användare"** — När man öppnar användarlistan
   saknas de senaste användarna. De dyker upp först om man bläddrar.
2. **"Filtrering fungerar inte"** — När man filtrerar på status (t.ex. `active`)
   visar listan inga resultat alls.
3. **"Jag försökte ta bort en användare som inte finns och det sa att det lyckades"** —
   DELETE-anropet returnerar alltid framgång, även när det inte borde.

## Din uppgift

### Steg 1: Reproducera buggarna

Testa själv och bekräfta att problemen finns. Använd terminalen:

```bash
# Bugg 1: Testa pagination — jämför sida 1 med den data du förväntar dig
curl 'http://localhost:3000/api/users?page=1&limit=5'

# Bugg 2: Testa filtrering — borde ge ~17 aktiva användare
curl 'http://localhost:3000/api/users?status=active'

# Bugg 3: Testa att radera en användare som inte finns
curl -X DELETE 'http://localhost:3000/api/users/99999'
```

### Steg 2: Formulera hypoteser

Innan du tittar i koden — skriv ned minst **3 möjliga orsaker** per bugg.
Använd AI Debugging Loop:

1. Beskriv symptomet
2. Visa felaktigt beteende (curl-output)
3. Formulera hypoteser
4. Prioritera den mest troliga orsaken
5. Testa en hypotes i taget
6. Verifiera root cause

Testa att ge AI symptomen och be om hjälp:

- "Paginering börjar på fel ställe. Sida 1 hoppar över de första resultaten.
  Vad kan vara fel?"
- "Filtrering på status=active returnerar 0 resultat trots att databasen
  har aktiva användare. Vad kan orsaken vara?"

### Steg 3: Hitta buggarna i koden

De relevanta filerna är:

- `src/lib/userService.ts` — service-lagret med databaslogik
- `src/app/api/users/route.ts` — API-route för att lista och skapa användare
- `src/app/api/users/[id]/route.ts` — API-route för enskilda användare

### Steg 4: Fixa buggarna

Implementera en fix för varje bugg. Verifiera med samma curl-kommandon som i steg 1.

### Steg 5: Dokumentera

Fyll i för varje bugg:

| | Bugg 1 | Bugg 2 | Bugg 3 |
|---|--------|--------|--------|
| **Symptom** | | | |
| **Mina hypoteser** | | | |
| **AI:s förslag** | | | |
| **Faktisk orsak** | | | |
| **Vad var vilseledande** | | | |
| **Min fix** | | | |

## Reflektionsfrågor

1. Hittade du buggarna snabbare med eller utan AI?
2. Gav AI rätt root cause direkt, eller föreslog den felaktiga spår?
3. Varför är det viktigt att formulera hypoteser *innan* man tittar i koden?
4. Hur kan du använda AI för att tänka systematiskt istället för att gissa?

## Tips

- Buggarna är i olika filer — en bugg per fil
- En av buggarna handlar om en matematisk beräkning
- En av buggarna handlar om hur data transformeras mellan lager
- En av buggarna handlar om felhantering som döljer problem

## Tid

Ca 30–40 minuter.

## Redovisning

Presentera (3–5 minuter):

1. Hur du gick tillväga för att hitta varje bugg
2. Vad AI föreslog vs vad som faktiskt var fel
3. Dina fixar och hur du verifierade dem
