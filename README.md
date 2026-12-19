# Bilježnica zadataka – To-Do web aplikacija s Firebase prijavom

**3. seminarski rad – Softversko inženjerstvo (IV2, IT smjer)**
**Autor:** Vedran Karabdić (vedran.karabdic@gmail.com) • **Profesor:** Admir Demir

## Kratak opis
Jednostavna web aplikacija za vođenje liste zadataka. Korisnik se prijavljuje preko
**Google računa** (Firebase Authentication). Nakon prijave vidi svoje ime, email i fotografiju,
te može dodavati, označavati i brisati zadatke. Zadaci se spremaju u **Cloud Firestore**
pod korisnikov ID, pa ih svaki korisnik vidi samo za sebe i na svim uređajima.

**Live verzija:** https://TVOJ-PROJEKT.web.app  *(zamijeni nakon deploya)*

## Funkcionalnosti
- Prijava putem Googlea (`signInWithPopup`), odjava (`signOut`)
- Prikaz imena, emaila i avatara prijavljenog korisnika
- Zaštićeni sadržaj: lista zadataka vidljiva samo nakon prijave
- Dodavanje, označavanje završenih i brisanje zadataka u realnom vremenu
- Filteri: svi / aktivni / završeni, brojač preostalih zadataka
- Responzivan dizajn (radi na mobitelu)
- Firestore sigurnosna pravila: korisnik pristupa samo svojim podacima
- Opcionalno: Facebook prijava (uključuje se zastavicom `ENABLE_FACEBOOK`)

## Tehnologije
HTML5, CSS3, vanilla JavaScript (ES moduli), Firebase Authentication, Cloud Firestore, Firebase Hosting.

## Struktura projekta
```
index.html          struktura stranice
style.css           izgled i responzivnost
app.js              prijava, odjava i logika zadataka
firebase-config.js  Firebase postavke (upiši svoje)
firestore.rules     sigurnosna pravila baze
firebase.json       postavke za Firebase Hosting
```

## Postavljanje Firebasea
1. Na https://console.firebase.google.com napravi projekt (**Add project**).
2. **Project settings → Your apps → Web (</>)**: registruj aplikaciju i kopiraj `firebaseConfig`
   u `firebase-config.js`.
3. **Authentication → Sign-in method → Google → Enable** (odaberi support email).
4. **Authentication → Settings → Authorized domains**: dodaj `localhost` i `tvojeime.github.io`
   (ako koristiš GitHub Pages). Domene `*.web.app` i `*.firebaseapp.com` već postoje.
5. **Firestore Database → Create database** (production mode), zatim u kartici **Rules**
   zalijepi sadržaj datoteke `firestore.rules` i klikni **Publish**.

## Pokretanje lokalno
ES moduli ne rade otvaranjem datoteke dvoklikom (`file://`), potreban je mali server:
```bash
python -m http.server 5500      # zatim otvori http://localhost:5500
# ili: VS Code → ekstenzija "Live Server" → Go Live
```

## Objava (deploy)
**Firebase Hosting:**
```bash
npm install -g firebase-tools
firebase login
firebase use --add        # odaberi svoj projekt
firebase deploy
```
**ili GitHub Pages:** Settings → Pages → Branch `main` / root.

## Napomena o sigurnosti
`apiKey` u `firebaseConfig`-u nije tajna za web aplikacije. Podaci su zaštićeni
Firestore pravilima i prijavom. Privatni ključevi se nikad ne stavljaju u repozitorij.
