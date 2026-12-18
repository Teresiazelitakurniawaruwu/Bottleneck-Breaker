const express = require('express');
const layouts = require('express-ejs-layouts');
const fs = require('fs').promises;
const { db, Player, Shift } = require('./models');
const buatBoss = require('./classes/Bottleneck');
const penilai = require('./classes/Penilai');

const app = express();
app.set('view engine', 'ejs');
app.use(layouts);
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Async 1: Membaca file JSON
async function muatLevel() {
  const isi = await fs.readFile('data/levels.json', 'utf8');
  return JSON.parse(isi).map(buatBoss);
}

const aman = fn => (req, res, next) => fn(req, res).catch(next);
const tidakAda = res => res.status(404).send('Data tidak ditemukan');

app.get('/', (req, res) => res.render('home'));

// READ
app.get('/operator', aman(async (req, res) => {
  const players = await Player.findAll({ include: Shift, order: [['id', 'DESC']] });
  res.render('form', { players });
}));

// CREATE
app.post('/operator', aman(async (req, res) => {
  const nama = (req.body.nama || '').trim();
  const divisi = (req.body.divisi || 'Produksi').trim();
  if (!nama) return res.redirect('/operator');
  const p = await Player.create({ nama, divisi });
  res.redirect('/duel/' + p.id);
}));

// UPDATE
app.post('/operator/:id/ubah', aman(async (req, res) => {
  const nama = (req.body.nama || '').trim();
  if (nama) await Player.update({ nama }, { where: { id: req.params.id } });
  res.redirect('/operator');
}));

// DELETE
app.post('/operator/:id/hapus', aman(async (req, res) => {
  await Player.destroy({ where: { id: req.params.id } });
  res.redirect('/operator');
}));

// Halaman Battle Pixel Art (Operator vs Boss Bottleneck)
app.get('/duel/:id', aman(async (req, res) => {
  const player = await Player.findByPk(req.params.id);
  if (!player) return tidakAda(res);
  const levels = (await muatLevel()).map(b => ({ ...b, serang: b.serang() }));
  res.render('duel', { player, levels });
}));

// Simpan hasil ke Database (Async 2: Query DB)
app.post('/duel/:id', aman(async (req, res) => {
  const player = await Player.findByPk(req.params.id);
  if (!player) return tidakAda(res);
  const jawaban = JSON.parse(req.body.jawaban || '[]');
  const hasil = penilai.hitungSkor(await muatLevel(), jawaban);
  const shift = await Shift.create({ ...hasil, PlayerId: player.id });
  res.redirect('/hasil/' + shift.id);
}));

app.get('/hasil/:id', aman(async (req, res) => {
  const shift = await Shift.findByPk(req.params.id, { include: Player });
  if (!shift) return tidakAda(res);
  const top = await Shift.findAll({ include: Player, order: [['skor', 'DESC']], limit: 10 });
  res.render('results', { shift, top });
}));

db.sync().then(() => app.listen(3000, () => console.log('Pixel Arena buka di http://localhost:3000'))); 