/**
 * Tests unitaires du lot du 22 décembre 2026 : trajets mesurés et guide
 * « Voyage d'affaires à Casablanca ».
 *   npm run test:voyage-affaires
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';

const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'voyage-affaires-'));
for (const nom of ['trajets', 'hotels-reference', 'devises', 'guide-affaires']) {
  const source = fs.readFileSync(new URL(`../src/lib/${nom}.ts`, import.meta.url), 'utf8');
  const js = ts
    .transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
    .outputText.replace(/from '\.\/([\w-]+)'/g, "from './$1.mjs'");
  fs.writeFileSync(path.join(dossier, `${nom}.mjs`), js);
}
const T = await import(pathToFileURL(path.join(dossier, 'trajets.mjs')).href);
const G = await import(pathToFileURL(path.join(dossier, 'guide-affaires.mjs')).href);
const D = await import(pathToFileURL(path.join(dossier, 'devises.mjs')).href);

let ok = 0;
let ko = 0;
function test(nom, f) {
  try {
    f();
    ok++;
    console.log(`  ok   ${nom}`);
  } catch (e) {
    ko++;
    console.log(` FAIL  ${nom} - ${e.message}`);
  }
}
const sp = (s) => String(s).replace(/[\u202f\u00a0]/g, ' ');
const prix = {
  maarif: { prix: 750, devise: 'MAD' },
  racine: { prix: 1100, devise: 'MAD' },
  triangle: { prix: 900, devise: 'MAD' },
  gauthier: { prix: 800, devise: 'MAD' },
  casablanca: { prix: 750, devise: 'MAD' },
};
const sansPrix = { maarif: null, racine: null, triangle: null, gauthier: null, casablanca: null };
const tout = (s) => sp(JSON.stringify(s));

console.log('Trajets');
test('six lignes, quatre quartiers', () => {
  assert.equal(T.LIGNES_TRAJETS.length, 6);
  assert.deepEqual(T.QUARTIERS_AVEC_TRAJETS, ['maarif-palmier-princesses', 'racine', 'triangle-d-or', 'gauthier-centre']);
  assert.equal(T.lignesTrajets('fr', ['maarif-palmier-princesses']).length, 3);
});
test('kilomètres « 2,8 km » en FR, « 2.8 km » en EN', () => {
  assert.equal(T.celluleTrajet({ min: 9, km: 2.8 }, 'fr'), '9 min · 2,8 km');
  assert.equal(T.celluleTrajet({ min: 9, km: 2.8 }, 'en'), '9 min · 2.8 km');
  assert.equal(T.km(28, 'fr'), '28,0 km');
  assert.ok(T.sourceTrajets('fr').includes('le 22 décembre 2026 en fin de matinée. Aux heures de pointe, prévoyez davantage.'));
});

console.log('Guide');
test('prix par quartier, Racine et Triangle d’Or au plus bas des deux', () => {
  const s = G.sectionsGuideAffaires('fr', prix, {});
  const l = s[1].blocs[1].items.map((m) => sp(m.map((x) => x.t).join('')));
  assert.ok(l[0].endsWith('Appartements IB Signature à partir de 750 MAD la nuit.'), l[0]);
  assert.ok(l[1].endsWith('À partir de 900 MAD la nuit.'), l[1]);
  assert.ok(l[2].endsWith('À partir de 800 MAD la nuit.'), l[2]);
  const e = G.sectionsGuideAffaires('en', prix, {});
  assert.ok(sp(e[1].blocs[1].items[0].map((x) => x.t).join('')).endsWith('IB Signature apartments from 750 MAD a night.'));
  assert.ok(sp(e[2].blocs[3].texte).startsWith('At IB Signature, apartments in Casablanca start from 750 MAD a night.'));
});
test('catalogue en repli : aucune phrase de prix IB Signature, page et FAQPage', () => {
  const s = G.sectionsGuideAffaires('fr', sansPrix, {});
  assert.ok(!/à partir de|IB Signature à partir|se louent/.test(tout(s[1]) + tout(s[2].blocs[3])));
  const f = G.faqGuideAffaires('fr', sansPrix);
  assert.ok(!/la nuit\./.test(tout(f[1])), tout(f[1]));
  assert.ok(!tout(f).includes('Chez IB Signature, les appartements'));
  assert.ok(G.faqGuideAffaires('en', sansPrix)[2].r.startsWith('On 22 December 2026'));
});
test('FAQPage : quatre questions, hôtels en phrase, sans liens', () => {
  const f = G.faqGuideAffaires('fr', prix);
  assert.equal(f.length, 4);
  assert.ok(sp(f[2].r).includes('Pestana Casablanca (Casablanca Finance City), 944 MAD ; Eurostars Casa Anfa (Casablanca Finance City), 885 MAD'));
  assert.ok(!tout(f).includes('→'));
  assert.ok(f[3].r.includes('arrivée autonome'));
});
test('liens vers les pages quartier publiées seulement', () => {
  const s = G.sectionsGuideAffaires('fr', prix, { racine: '/fr/location-appartement/casablanca/racine' });
  const items = s[1].blocs[1].items;
  assert.equal(items[1].find((m) => m.t === 'Racine').href, '/fr/location-appartement/casablanca/racine');
  assert.equal(items[0].find((m) => m.t === 'le Maârif et les Princesses').href, undefined);
});
test('dateModified, méta-descriptions, ni tiret cadratin ni autre marque', () => {
  assert.equal(G.modifieGuideAffaires(), '2026-12-22');
  for (const l of ['fr', 'en']) {
    const d = G.textesGuideAffaires(l).description;
    assert.ok(d.length >= 70 && d.length <= 160, `${d.length}`);
  }
  for (const f of ['trajets', 'hotels-reference', 'guide-affaires', 'devises']) {
    const t = fs.readFileSync(new URL(`../src/lib/${f}.ts`, import.meta.url), 'utf8');
    assert.ok(!t.includes('\u2014'), f);
    assert.ok(!new RegExp(['stay', 'tle'].join(''), 'i').test(t), f);
  }
});

console.log('Devises');
const taux = { EUR: 1, MAD: 10.8, USD: 1.05 };
test('conversion EUR vers MAD et USD, arrondie à l\'unité', () => {
  assert.deepEqual(D.convertir(49, 'EUR', 'MAD', taux), { valeur: 529, devise: 'MAD', converti: true });
  assert.deepEqual(D.convertir(49, 'EUR', 'USD', taux), { valeur: 51, devise: 'USD', converti: true });
  assert.deepEqual(D.convertir(885, 'MAD', 'EUR', taux), { valeur: 82, devise: 'EUR', converti: true });
  assert.equal(sp(D.prixEcrit(1180, 'MAD', 'MAD', taux, 'fr')), '1 180 MAD');
});
test('taux absent : le prix reste dans sa devise d\'origine', () => {
  assert.deepEqual(D.convertir(49, 'EUR', 'MAD', { EUR: 1, MAD: 0, USD: 0 }), { valeur: 49, devise: 'EUR', converti: false });
  assert.equal(D.prixEcrit(885, 'MAD', 'EUR', { EUR: 1 }, 'fr'), '885 MAD');
});
test('jetons : écrits dans la devise choisie, note « converti » seulement si converti', () => {
  const t = `à partir de ${D.jetonPrix(49, 'EUR')} la nuit`;
  assert.equal(D.ecrireJetons(t, 'EUR', taux, 'fr'), 'à partir de 49 EUR la nuit');
  assert.equal(D.ecrireJetons(t, 'MAD', taux, 'fr'), 'à partir de 529 MAD la nuit');
  assert.equal(D.jetonsConvertis(t, 'EUR', taux), false);
  assert.equal(D.jetonsConvertis(t, 'MAD', taux), true);
  assert.ok(!D.estDevise('GBP') && D.estDevise('MAD') && D.DEVISE_DEFAUT === 'EUR');
});
test('guide : prix et hôtels marqués dans la page, en clair dans FAQPage', () => {
  const s = G.sectionsGuideAffaires('fr', prix, {}, true);
  const hotels = s[2].blocs.find((b) => b.genre === 'hotels');
  assert.ok(D.aDesJetons(hotels.lignes[0][2]));
  assert.equal(sp(D.ecrireJetons(hotels.lignes[0][2], 'EUR', taux, 'fr')), '87 EUR');
  assert.ok(D.aDesJetons(s[1].blocs[1].items[0].map((m) => m.t).join('')));
  assert.ok(!D.aDesJetons(JSON.stringify(G.faqGuideAffaires('fr', prix))));
});

console.log(`\n${ok} ok, ${ko} en échec`);
process.exit(ko ? 1 : 0);
