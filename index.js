const { Sequelize, DataTypes } = require('sequelize');

const db = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite',
  logging: false
});

const Player = db.define('Player', {
  nama: { type: DataTypes.STRING, allowNull: false },
  divisi: { type: DataTypes.STRING, defaultValue: 'Produksi' }
});

const Shift = db.define('Shift', {
  benar: { type: DataTypes.INTEGER, defaultValue: 0 },
  total: { type: DataTypes.INTEGER, defaultValue: 0 },
  skor: { type: DataTypes.INTEGER, defaultValue: 0 },
  status: { type: DataTypes.STRING, defaultValue: 'SELESAI' }
});

// Relasi One-to-Many: 1 Player bisa punya banyak riwayat Shift/Duel
Player.hasMany(Shift, { onDelete: 'CASCADE' });
Shift.belongsTo(Player);

module.exports = { db, Player, Shift };