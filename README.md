# Little Yellow

repo gotov

napravljen skeleton za sada sve se moze raditi na svojim features

localStorage napravio za kao database za sad dok se ne dogovorimo kako sta, stavljeno da se update in real time umjesto brisanja local storage u browser-u.

Svaki report: `id, type, neighborhood, description, status, confirmations, reporterId, createdAt, history`.

Types, naselja i statusi su u `src/data/seed.js`.

repo setup, project skeleton 
_____________________________

Report Card

Dodan report card da user moze napraviti report. Report button napravljen i odvede na drugi page poseban za pravljenje report-a.

Kada se vrati na pocetnu stranu problema moze edit/delete svoj report.

Dodan filter na neighbourhoods jer mozda cemo ih vise dodati u buducnosti.

Razmisljao sam da se napravi admin/user gdje admin moze dodavati statuse na probleme i brisati ih ali to cemo se dogovorit poslije kad budemo pravili. 

Promjenio sam imena par fajlova da je lakse skontati koji sta radi.