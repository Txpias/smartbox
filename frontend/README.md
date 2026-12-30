# Smartbox

Suomenkielinen käyttöliittymä ESP-laitteiden mittauksille ja LED-ohjaukselle. Toteutus käyttää Next.js App Routeria, TypeScriptiä, Tailwind CSS:ää, TanStack Querya ja Rechartsia.

## Käynnistä demo

Käytä Node.js 24:ää ja npm:ää. Aja repon juuresta

```sh
cd frontend
npm ci
npm run dev
```

Avaa [localhost:3000](http://localhost:3000). Demo käynnistyy yhdellä simuloidulla ESP32-C3:lla ilman palvelinta tai ympäristömuuttujia.

- **Laitteet → Lisää demolaite** luo toisen ESP:n. Vaihda laitetta yleiskuvan nimivalikosta tai kopioi laitteen oma URL.
- **Laitteen tiedot → Simuloi yhteyskatkoa** pysäyttää demon mittaukset ja lukitsee ohjauksen. Valitse samasta ikkunasta **Palauta demoyhteys**.
- **Mittaushistoria** näyttää tunnin, vuorokauden, viikon tai 30 päivää. Paina selitettä piilottaaksesi yhden käyrän. Kuvaajan yläreunasta saat tilastot ja CSV-tiedoston.
- **Asetukset** vaihtaa teeman ja tilatietojen päivitysvälin. Teema seuraa oletuksena käyttöjärjestelmää.

Demolaitteet, LED-asetukset ja enintään 100 tapahtumaa laitetta kohden tallentuvat selaimen `smartbox.demo.v1`-avaimeen. Mittaukset syntyvät ajan ja laitetunnuksen perusteella. Poistamalla avaimen ja avaamalla etusivun uudelleen saat alkuperäisen demon. Jos selaimen tallennustila on estetty, muutokset säilyvät sivun uudelleenlataukseen asti.

## Jatkokehitys

| Muutos                                                | Aloita tästä                                                     |
| ----------------------------------------------------- | ---------------------------------------------------------------- |
| Lisää mittari tai muuta näkymän järjestystä           | `src/components/dashboard/overview.tsx` ja `metric-card.tsx`     |
| Muuta LED-värejä tai laitteen piirrosta               | `src/components/dashboard/light-card.tsx` ja `device-render.tsx` |
| Muuta teemaa tai mobiiliasettelua                     | `src/app/globals.css` ja `src/styles/`                           |
| Muuta datan rakennetta tai REST-reittejä              | `src/data/contracts.ts` ja `src/data/fastapi.ts`                 |
| Muuta simulaatiota                                    | `src/data/demo.ts` ja `demo-measurements.ts`                     |
| Muuta kyselyjä, päivitysvälejä tai välimuistia        | `src/hooks/use-smartbox.ts`                                      |
| Muuta kuvaajien asteikkoja, aikavyöhykettä tai CSV:tä | `src/lib/chart.ts` ja `format.ts`                                |

Lisää oikea laite backendin palauttamaan listaan pysyvällä, yksilöllisellä `id`-arvolla. Sama tunnus yhdistää laitteen tilaan, historiaan, tapahtumiin ja komentoihin. Käyttöliittymä lukee listan dynaamisesti. Komentojen kohde pysyy samana, vaikka käyttäjä vaihtaisi näkymää tai listan järjestys muuttuisi.

## FastAPI-yhteys

Repon lähtöversiossa `bec53ea` laite- ja historiareitit palauttavat esimerkkiviestejä. Myös `app/main.py`-tiedoston tuoma `mqtt_lifespan` puuttuu `app/core/mqtt.py`-tiedostosta. Alla on frontendin odottama **rajapintaehdotus**. Toteuta backendin vastaukset tai sovita `fastapi.ts` valmiiseen palveluun. LED- ja tapahtumareitit ovat uusia.

1. Luo `frontend/.env.local` ja lisää `NEXT_PUBLIC_SMARTBOX_API_URL=http://localhost:8000`. Anna pelkkä palvelun osoite ilman `/api/routes`-osaa.
2. Käynnistä frontend uudelleen komennolla `npm run dev:local` ja avaa [localhost:8080](http://localhost:8080). Tämä osoite löytyy nykyisestä FastAPI-sovelluksen CORS-listasta.
3. Tarkista **Laitteet**. Väärä vastausmuoto ja yhteysvirheet näytetään käyttäjälle. Tyhjennä muuttuja ja käynnistä uudelleen palataksesi demoon.

Kaikkien reittien alussa on `/api/routes`. Vastaukset validoidaan Zodilla. Oheisissa esimerkeissä `id` on `esp-01`.

| Pyyntö                                                        | Odotettu JSON-vastaus                                                                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `GET /devices/status`                                         | `{"devices":[{"id":"esp-01","name":"Smartbox 01","location":"Työhuone","model":"ESP32-C3"}]}`                                   |
| `GET /devices/status/device?device_id=esp-01`                 | Alla oleva tilaobjekti                                                                                                          |
| `GET /sensors/temperatures/history?device_id=esp-01&hours=24` | `{"device_id":"esp-01","measurements":[{"timestamp":"2026-12-30T12:00:00Z","temperature":22.5,"humidity":43.1}]}`               |
| `GET /devices/esp-01/events?limit=100`                        | `{"device_id":"esp-01","events":[{"id":"1","timestamp":"2026-12-30T12:00:00Z","kind":"motion","message":"Liikettä havaittu"}]}` |
| `PUT /devices/esp-01/led`                                     | `{"device_id":"esp-01","led":{"enabled":true,"brightness":70,"color":"#13dba2"}}`                                               |

```json
{
  "device_id": "esp-01",
  "connected": true,
  "last_seen": "2026-12-30T12:00:00Z",
  "measurement": {
    "timestamp": "2026-12-30T12:00:00Z",
    "temperature": 22.5,
    "humidity": 43.1
  },
  "led": { "enabled": true, "brightness": 70, "color": "#13dba2" },
  "health": {
    "mqtt_connected": true,
    "rssi_dbm": -55,
    "free_heap_bytes": 174080,
    "uptime_seconds": 3600,
    "firmware": "1.2.0"
  }
}
```

- Tunnuksissa sallitaan kirjaimet A–Z ja a–z, numerot, alaviiva ja yhdysmerkki. `location` voi olla `null`.
- Käytä ISO 8601 -aikoja, joissa on `Z` tai UTC-siirtymä. Näkymä käyttää Suomen aikaa ja CSV aina UTC-aikaa. Yli viisi minuuttia vanha mittaus merkitään vanhentuneeksi tilaa haettaessa.
- Lämpötila on celsiusasteina ja ilmankosteus prosentteina. Tuntematon arvo on `null`. Myös `measurement`, `last_seen`, `led` ja yksittäiset `health`-arvot voivat olla `null`. Kun `led` on `null`, laitteelle ei tarjota LED-ohjausta.
- Historia käyttää `hours`-arvoja 1, 24, 168 ja 720. Harvenna tiheä historia tarvittaessa palvelimella. Tilastot lasketaan palautetuista mittauspisteistä.
- Tapahtumalajit ovat `connection`, `light`, `motion`, `system` ja `warning`.
- PUT-pyynnön runko on tilaobjektin `led`-kentän sisältö. Kirkkaus on kokonaisluku 0–100 ja väri on muodossa `#RRGGBB`. Palauta vahvistettu tila tai virhekoodi. Frontend lähettää kirkkauskomennon liukusäätimen vapautuessa.

## Tarkistukset ja julkaisu

Suorita `frontend`-kansiossa `npm run check` (reittityypit, TypeScript, ESLint, Tailwind-käännös ja testit) ja `npm run build` (tuotantokäännös). Muotoile lähdekoodi komennolla `npm run format`.

Aseta Vercelissä projektin **Root Directory** arvoon `frontend` ja valitse **Next.js**. Jätä API-muuttuja tyhjäksi demoa varten. Oikeassa käytössä selain tarvitsee yhteyden HTTPS-rajapintaan. Pelkällä kotiverkko- tai Tailscale-osoitteella yhteys vaatii vastaavan verkkoyhteyden myös käyttäjän laitteelta.

Lisää frontendin täsmällinen osoite backendin sallittuihin alkuperiin. Toteuta tunnistautuminen, laitekohtaiset käyttöoikeudet ja istuntoevästeitä käytettäessä CSRF-suojaus palvelimella ennen julkista käyttöä. Selaimen lähettämissä pyynnöissä on `credentials: "include"`. Pidä MQTT-tunnukset ja muut salaisuudet palvelimella. `NEXT_PUBLIC_`-arvot näkyvät käyttäjälle, ja niiden muutos vaatii uuden käännöksen.
