class Bottleneck {
  constructor(data) {
    this.id = data.id;
    this.nama = data.nama;
    this.tipe = data.tipe;
    this.soal = data.soal;
    this.opsi = data.opsi;
    this.kunci = data.kunci;
    this.waktu = 15;
    this.damage = 15;
  }

  serang() {
    return `${this.nama} melancarkan gangguan jalur produksi!`;
  }
}

class Overload extends Bottleneck {
  constructor(data) {
    super(data);
    this.waktu = 12;
    this.damage = 20;
  }
  serang() {
    return 'ANTREAN MEMBLUDAK! Conveyor dipercepat 2x lipat!';
  }
}

class Downtime extends Bottleneck {
  constructor(data) {
    super(data);
    this.waktu = 14;
    this.damage = 18;
  }
  serang() {
    return 'MESIN OVERHEAT! Layar bergetar keras!';
  }
}

class Defect extends Bottleneck {
  constructor(data) {
    super(data);
    this.waktu = 15;
    this.damage = 16;
  }
  serang() {
    return 'CACAT KUALITAS! Kardus reject menghalangi pandangan!';
  }
}

class Delay extends Bottleneck {
  constructor(data) {
    super(data);
    this.waktu = 16;
    this.damage = 15;
  }
  serang() {
    return 'BOTTLENECK MATERIAL! Waktu berpikir dikurangi!';
  }
}

function buatBoss(data) {
  switch (data.tipe) {
    case 'Overload': return new Overload(data);
    case 'Downtime': return new Downtime(data);
    case 'Defect': return new Defect(data);
    case 'Delay': return new Delay(data);
    default: return new Bottleneck(data);
  }
}

module.exports = buatBoss;