# GUIDA DEPLOY GRATUITO - Vercel + Railway + MongoDB Atlas

Segui questi passaggi per hostare il sito GRATIS.

---

## STEP 1: Salva il codice su GitHub

1. Su Emergent, clicca **"Save to GitHub"**
2. Scegli un nome per il repository (es. `frate-tac-website`)
3. Attendi che il codice venga caricato
4. Vai su github.com e verifica che il repo sia stato creato

---

## STEP 2: Crea Database MongoDB Atlas (GRATIS)

1. Vai su https://www.mongodb.com/atlas
2. Clicca **"Try Free"** → Registrati
3. Crea un nuovo progetto
4. Clicca **"Build a Database"**
5. Scegli **"M0 FREE"** (512MB gratis)
6. Scegli la regione più vicina (es. Frankfurt)
7. Clicca **"Create"**

### Configura accesso:
8. Crea un utente database:
   - Username: `admin`
   - Password: (genera una sicura e SALVALA)
9. In "Network Access" → "Add IP Address" → **"Allow Access from Anywhere"** (0.0.0.0/0)

### Ottieni la Connection String:
10. Clicca **"Connect"** → **"Connect your application"**
11. Copia la stringa, sarà tipo:
```
mongodb+srv://admin:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```
12. Sostituisci `PASSWORD` con la password che hai creato

---

## STEP 3: Deploy Backend su Railway (GRATIS)

1. Vai su https://railway.app
2. Clicca **"Login"** → Accedi con GitHub
3. Clicca **"New Project"** → **"Deploy from GitHub repo"**
4. Seleziona il tuo repository
5. Railway chiederà quale cartella: scegli **`/backend`**

### Aggiungi variabili d'ambiente:
6. Vai nella tab **"Variables"**
7. Aggiungi:
```
MONGO_URL = mongodb+srv://admin:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
DB_NAME = frate_tac_db
```

8. Railway farà il deploy automaticamente
9. Vai in **"Settings"** → **"Domains"** → **"Generate Domain"**
10. Copia l'URL generato (es. `frate-tac-backend.up.railway.app`)

---

## STEP 4: Deploy Frontend su Vercel (GRATIS)

1. Vai su https://vercel.com
2. Clicca **"Login"** → Accedi con GitHub
3. Clicca **"Add New..."** → **"Project"**
4. Seleziona il tuo repository
5. In "Root Directory" clicca **"Edit"** e seleziona **`frontend`**
6. Clicca **"Deploy"**

### Aggiungi variabile d'ambiente:
7. Dopo il deploy, vai in **"Settings"** → **"Environment Variables"**
8. Aggiungi:
```
REACT_APP_BACKEND_URL = https://TUO-BACKEND.up.railway.app
```
(Usa l'URL di Railway dal passo precedente, SENZA slash finale)

9. Vai in **"Deployments"** → clicca sui 3 puntini → **"Redeploy"**

---

## STEP 5: Collega il dominio (opzionale)

### Su Vercel (frontend):
1. Vai in **"Settings"** → **"Domains"**
2. Aggiungi il tuo dominio (es. `fratetac.it`)
3. Segui le istruzioni per configurare i DNS

### DNS da configurare:
- Tipo: **A** → Valore: `76.76.21.21`
- Tipo: **CNAME** (per www) → Valore: `cname.vercel-dns.com`

---

## RIEPILOGO URL

| Servizio | URL |
|----------|-----|
| Frontend (Vercel) | `https://tuo-sito.vercel.app` |
| Backend (Railway) | `https://tuo-backend.up.railway.app` |
| Database (Atlas) | Stringa di connessione |
| Dominio custom | `https://tuodominio.it` |

---

## COSTI

| Servizio | Piano | Costo |
|----------|-------|-------|
| Vercel | Hobby | **GRATIS** |
| Railway | Starter | **GRATIS** (500 ore/mese) |
| MongoDB Atlas | M0 | **GRATIS** (512MB) |
| Dominio .it | Annuale | ~5-10€/anno |

**TOTALE: €0/mese** (+ dominio opzionale)

---

## LIMITI DEL PIANO GRATUITO

- **Railway**: 500 ore/mese (circa 20 giorni continui). Se finiscono, il backend si ferma fino al mese successivo.
- **MongoDB Atlas**: 512MB di storage. Sufficiente per migliaia di prenotazioni.
- **Vercel**: 100GB bandwidth/mese. Più che sufficiente.

---

## TROUBLESHOOTING

### Il backend non si avvia:
- Controlla le variabili d'ambiente su Railway
- Verifica che MONGO_URL sia corretto
- Guarda i log su Railway

### Il frontend non carica i dati:
- Verifica REACT_APP_BACKEND_URL su Vercel
- L'URL deve essere HTTPS e SENZA slash finale
- Fai "Redeploy" dopo aver aggiunto la variabile

### Errore CORS:
- Il backend già supporta CORS, non dovrebbero esserci problemi

---

## LINK UTILI

- MongoDB Atlas: https://www.mongodb.com/atlas
- Railway: https://railway.app
- Vercel: https://vercel.com
- Verifica DNS: https://dnschecker.org
