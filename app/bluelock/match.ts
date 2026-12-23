import { stages, type Save } from "./campaign";

type Point = { x: number; z: number };
export type Command = "shot" | "pass" | "dash";
export type Sound = Command | "flow" | "goal" | "steal";
export const WIDTH = 8, END = 12, POST = 3;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const limit = (x: number, max: number) => Math.max(-max, Math.min(max, x));

function player(id: number, home: boolean) {
  return { id, home, x: 0, z: 0, vx: 0, vz: 0, heading: 0, dash: 0, stun: 0, kicks: 0 };
}
type Player = ReturnType<typeof player>;
type Flight = { from: Player; to?: Player; power: boolean; age: number; vx: number; vz: number };

export class Match {
  level: number;
  save: Save;
  home: Player[];
  away: Player[];
  players: Player[];
  active: Player;
  owner: Player;
  ball = { x: 0, z: 0, y: .32 };
  flight: Flight | null = null;
  stick = { x: 0, z: 0 };
  time = 0;
  cooldown = 0;
  protectedFor = 0;
  held = 0;
  flow = 25;
  score = [0, 0];
  celebration = 0;
  cutIn = 0;
  scored = 0;
  finished = false;
  note = "";
  noteTime = 0;
  passes = 0;
  steals = 0;
  private sound: (kind: Sound) => void = () => {};

  constructor(level: number, save: Save) {
    this.level = level;
    this.save = save;
    const size = stages[level].size;
    this.home = [-1, ...save.partners].slice(0, size).map(id => player(id, true));
    const others = [level, 4, 3, 2, 1, 0].filter((id, i, all) =>
      id <= level && !save.partners.slice(0, size - 1).includes(id) && all.indexOf(id) === i);
    // Os atletas da base completam as equipes da seleção.
    this.away = Array.from({ length: size }, (_, i) => player(others[i] ?? 6 + i, false));
    this.players = this.home.concat(this.away);
    this.active = this.owner = this.home[0];
    this.kickoff(true);
  }

  setSound(play: (kind: Sound) => void) { this.sound = play; }
  steer(x: number, z: number) { this.stick.x = x; this.stick.z = z; }

  perk(id: number) { return this.home.some(p => p.id === id); }

  kickoff(home: boolean) {
    for (const squad of [this.home, this.away]) {
      const side = squad === this.home ? 1 : -1;
      squad.forEach((p, i) => {
        p.x = [0, -4.6, 4.6, 0][i] * side;
        p.z = side * (i === 0 ? (home === p.home ? 1 : 4) : i === 3 ? 8 : 3);
        p.heading = p.home ? Math.PI : 0;
        p.vx = p.vz = p.stun = p.dash = 0;
      });
    }
    this.active = this.home[0];
    this.cooldown = 0;
    this.take(home ? this.active : this.away[0]);
  }

  private take(p: Player) {
    this.owner = p;
    if (p.home) this.active = p;
    this.flight = null;
    this.held = 0;
    this.protectedFor = p.home ? .68 : .38;
    this.carry();
  }

  private carry() {
    const p = this.owner;
    this.ball.x = limit(p.x + Math.sin(p.heading) * .76, WIDTH - .2);
    this.ball.z = p.z + Math.cos(p.heading) * .76;
    this.ball.y = .32 + .05 * Math.abs(Math.sin(this.time * 12));
  }

  keeper(top: boolean) {
    return Math.sin(this.time * (top ? 1.35 + this.level * .13 : 1.6) + (top ? 0 : 2)) * 1.95;
  }

  private flash(text: string) { this.note = text; this.noteTime = .76; }
  private gain(value: number) {
    if (this.flow < 100 && this.flow + value >= 100) this.flash("Flow pronto!");
    this.flow = Math.min(100, this.flow + value);
  }

  private kick(to?: Player) {
    const p = this.owner;
    const side = p.home ? -1 : 1;
    const power = !to && (p.home ? this.flow >= 100 : p.id === 5 && this.time > 8 && this.score[1] % 2 === 0);
    let speed = 18;
    let x: number, z: number;
    if (to) {
      x = to.x;
      z = to.z;
      if (p.home) speed *= (this.perk(2) ? 1.4 : 1) * (this.save.weapon === 2 ? 1.35 : 1);
    } else {
      const range = END - side * p.z;
      const target = p.home && Math.abs(this.stick.x) > .24 ? Math.sign(this.stick.x) : this.keeper(p.home) > 0 ? -1 : 1;
      const spread = p.home ? Math.max(0, range - (this.save.weapon === 0 ? 11 : 8)) * .23 : 1.2 - this.level * .13;
      x = target * (power ? 2.35 : 2.05 + Math.sin(4 * this.time + this.held) * spread);
      z = side * END;
      speed = power ? 36 : p.home ? 20 * (this.perk(0) ? 1.15 : 1) * (this.save.weapon === 0 ? 1.2 : 1) : 15 + this.level;
      if (power) {
        if (p.home) this.flow = 0;
        this.cutIn = .6;
        this.noteTime = 0;
      } else if (p.home) this.gain(13);
    }
    p.heading = Math.atan2(x - p.x, z - p.z);
    p.kicks++;
    this.carry();
    this.flight = { from: p, to, power, age: 0, vx: speed * Math.sin(p.heading), vz: speed * Math.cos(p.heading) };
    this.sound(power ? "flow" : to ? "pass" : "shot");
  }

  command(command: Command) {
    if (this.finished || this.celebration > 0 || this.cutIn > 0) return;
    const p = this.active;
    if (p.stun > 0) return;
    if (command === "dash") {
      if (this.cooldown > 0) return;
      const dir = Math.hypot(this.stick.x, this.stick.z) > .1 ? this.stick :
        this.owner.home ? { x: 0, z: -1 } : { x: this.owner.x - p.x, z: this.owner.z - p.z };
      p.heading = Math.atan2(dir.x, dir.z);
      p.dash = this.save.weapon === 1 ? .34 : .25;
      this.cooldown = (this.save.weapon === 1 ? 1.6 : 2.3) * (this.perk(1) ? .75 : 1);
      this.sound("dash");
      if (this.owner.home && this.away.some(a => distance(p, a) < 3.6)) this.gain(22);
    } else if (!this.owner.home) {
      if (command === "shot") {
        this.tackle(p, (this.perk(4) ? 3 : 2.4));
      } else {
        const mates = this.home.filter(m => m !== p);
        this.active = mates.sort((a,b) => distance(a,this.ball) - distance(b,this.ball))[0] ?? p;
      }
    } else if (!this.flight) {
      if (command === "shot") this.kick();
      else {
        const value = (m: Player) => ((m.x - p.x) * this.stick.x + (m.z - p.z) * this.stick.z) / Math.max(1, distance(p, m)) - .04 * m.z;
        const mate = this.home.filter(m => m !== p).sort((a,b) => value(b) - value(a))[0];
        if (mate) this.kick(mate);
      }
    }
  }

  private tackle(p: Player, radius: number) {
    const q = this.owner;
    if (q.home === p.home || this.flight || this.protectedFor > 0 || q.dash > 0 || p.stun > 0 || distance(p,q) > radius) return;
    q.stun = .55;
    this.take(p);
    this.sound("steal");
    if (p.home) {
      this.steals++;
      this.gain(24);
    }
  }

  private move(p: Player, x: number, z: number, speed: number, dt: number) {
    if (p.dash > 0) {
      x = Math.sin(p.heading);
      z = Math.cos(p.heading);
      speed = 14;
    }
    const scale = p.stun > 0 ? 0 : speed / Math.max(1, Math.hypot(x,z));
    p.vx = x * scale;
    p.vz = z * scale;
    if (Math.abs(p.vx) + Math.abs(p.vz) > .12) p.heading = Math.atan2(x,z);
    p.x = limit(p.x + p.vx * dt, WIDTH - .65);
    p.z = limit(p.z + p.vz * dt, END - 1.1);
  }

  private cpu(p: Player, dt: number) {
    const team = p.home ? this.home : this.away;
    const i = team.indexOf(p);
    const side = p.home ? -1 : 1;
    let x = this.owner.x, z = this.owner.z;
    let speed = p.home ? 4.6 : 3.45 + this.level * .34;
    if (p === this.flight?.to) {
      x = p.x; z = p.z;
    } else if (p === this.owner && !this.flight) {
      const gap = distance(p, this.active);
      x = Math.sin(this.time * 2.1) * 2.6;
      z = END;
      speed *= .88;
      if (p.stun <= 0 && this.held > .48) {
        if (p.z > 5.2 - this.level * .44) this.kick();
        else if (gap < 2.5 && p.id === 1 && this.held < .6) {
          p.heading = this.active.x > p.x ? -.8 : .8;
          p.dash = .26;
        } else if (gap < 2.9 && this.held > 1) {
          const mate = team.find(m => m !== p && m.z > p.z + 1.5);
          if (mate) this.kick(mate);
        }
      }
    } else if (p.home === this.owner.home) {
      x = [-2.8,-5,5,1][i] * side;
      z = limit(this.ball.z + side * (i === 3 ? -4 : 4), 8.4);
    } else {
      const chase = team.every(m => m === p || m.stun > 0 || distance(m,this.ball) >= distance(p,this.ball));
      if (!chase || this.flight) {
        x = this.ball.x * .35 + [0,-3.6,3.6,0][i];
        z = limit(this.ball.z * .45 - side * (i === 3 ? 7 : 4), 9);
      }
    }
    this.move(p, x - p.x, z - p.z, speed * (p.id === 3 ? 1.12 : 1), dt);
  }

  private travel(f: Flight, dt: number) {
    const b = this.ball;
    b.x += f.vx * dt;
    b.z += f.vz * dt;
    f.age += dt;
    b.y = .32 + (f.to ? .14 : .65) * Math.sin(Math.min(Math.PI, f.age * 4));
    for (const p of this.players) {
      if (p === f.from || p.stun > 0 || f.power) continue;
      const receive = p === f.to;
      if (!receive && (p.home === f.from.home || distance(b,p) > .77)) continue;
      if (receive && distance(b,p) > 1) continue;
      if (p.home) {
        if (receive) { this.passes++; this.gain(this.save.weapon === 2 ? 40 : 20); }
        else this.gain(16);
      }
      this.take(p);
      return;
    }
    if (Math.abs(b.z) >= END) {
      const top = b.z < 0;
      const goal = Math.abs(b.x) < POST && (f.power || Math.abs(this.keeper(top) - b.x) > .98);
      if (goal) {
        this.scored = top ? 0 : 1;
        this.score[this.scored]++;
        this.celebration = 1.55;
        this.flight = null;
        this.noteTime = 0;
        this.gain(top ? 24 : 32);
        this.sound("goal");
        return;
      }
      this.flash(Math.abs(b.x) < POST ? "Defesa!" : "Pra fora!");
      this.take((top ? this.away : this.home).reduce((a,c) => distance(a,b) < distance(c,b) ? a : c));
    } else if (Math.abs(b.x) >= WIDTH || f.age > 1.7) {
      this.take(this.players.reduce((a,c) => distance(a,b) < distance(c,b) ? a : c));
    }
  }

  step(dt: number) {
    if (this.finished) return;
    if (this.cutIn > 0) { this.cutIn -= dt; return; }
    if (this.flight?.power) dt *= .70;
    if (this.celebration > 0) {
      this.celebration -= dt;
      if (this.celebration <= 0) {
        if (this.score[this.scored] >= stages[this.level].target) this.finished = true;
        else this.kickoff(this.scored !== 0);
      }
      return;
    }
    this.time += dt;
    this.noteTime -= dt;
    this.protectedFor -= dt;
    this.held += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.gain(2 * dt);
    for (const p of this.players) {
      p.stun = Math.max(0, p.stun - dt);
      p.dash = Math.max(0, p.dash - dt);
      if (p === this.active) this.move(p, this.stick.x, this.stick.z, this.perk(3) ? 6.6 : 5.9, dt);
      else this.cpu(p, dt);
    }
    if (this.flight) {
      if (this.cutIn <= 0) this.travel(this.flight, dt);
    }
    else {
      for (const p of this.players) this.tackle(p, p === this.active ? 1.45 : p.id === 4 ? 1.32 : 1.04);
      this.carry();
    }
  }
}
