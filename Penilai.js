class Penilai {
  hitungSkor(levels, jawabanUser) {
    const total = levels.length;
    let benar = 0;
    let totalRasioWaktu = 0;

    levels.forEach((lvl, idx) => {
      const jawab = jawabanUser[idx];
      if (!jawab) return;
      if (Number(jawab.pilihan) === Number(lvl.kunci)) {
        benar++;
        const rasio = Math.max(0, Math.min(1, jawab.sisaWaktu / lvl.waktu));
        totalRasioWaktu += rasio;
      }
    });

    // Rumus CPMK-1: (benar/total) * 70 + (rata-rata rasio waktu) * 30
    const skorAkurasi = total > 0 ? (benar / total) * 70 : 0;
    const skorKecepatan = total > 0 ? (totalRasioWaktu / total) * 30 : 0;
    const skor = Math.round(skorAkurasi + skorKecepatan);

    return { benar, total, skor, status: skor >= 70 ? 'MENANG' : 'KALAH' };
  }
}

module.exports = new Penilai(); 