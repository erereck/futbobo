import type { Club } from "./game-data";

// Elencos da primeira divisão da Costa Rica na temporada 2026/27 (Apertura 2026 + Clausura 2027).
// As forças e reputações são valores de balanceamento do Futbobo, não avaliações oficiais.
// A liga segue com 10 clubes: Inter San Carlos subiu como campeão da Liga de Ascenso e Guadalupe caiu.
// O Municipal Liberia perdeu a licença; Escorpiones herdou a vaga porque o Guadalupe não pôde jogar a repescagem.
export const COSTA_RICA_CLUBS: Club[] = [
  // Liga Promerica: os dois gigantes do Clásico Nacional na frente, Herediano e Cartaginés logo atrás.
  { id: "alajuelense", name: "Liga Deportiva Alajuelense", shortName: "Alajuelense", abbr: "ALA", city: "Alajuela", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#d71920", secondary: "#111111", reputation: 3, strength: 70, academy: 4 },
  { id: "saprissa", name: "Deportivo Saprissa", shortName: "Saprissa", abbr: "SAP", city: "San José", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#5b2d8e", secondary: "#ffffff", reputation: 3, strength: 69, academy: 4 },
  { id: "herediano", name: "Club Sport Herediano", shortName: "Herediano", abbr: "HER", city: "Heredia", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#f5c400", secondary: "#d71920", reputation: 3, strength: 67, academy: 3 },
  { id: "cartagines", name: "Club Sport Cartaginés", shortName: "Cartaginés", abbr: "CAR", city: "Cartago", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#0b3d91", secondary: "#ffffff", reputation: 2, strength: 65, academy: 3 },
  // Sporting trocou Pavas por Grecia no Clausura 2026.
  { id: "sporting-fc-costa-rica", name: "Sporting Football Club", shortName: "Sporting FC", abbr: "SPO", city: "Grecia", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#ffffff", secondary: "#111111", reputation: 1, strength: 62, academy: 2 },
  { id: "ad-san-carlos", name: "Asociación Deportiva San Carlos", shortName: "San Carlos", abbr: "SCA", city: "Ciudad Quesada", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#d71920", secondary: "#1f3f99", reputation: 1, strength: 61, academy: 2 },
  { id: "puntarenas-fc", name: "Puntarenas Fútbol Club", shortName: "Puntarenas", abbr: "PUN", city: "Puntarenas", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#f47920", secondary: "#ffffff", reputation: 1, strength: 60, academy: 2 },
  { id: "perez-zeledon", name: "Asociación Deportiva Municipal Pérez Zeledón", shortName: "Pérez Zeledón", abbr: "PZE", city: "San Isidro de El General", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#1f4ea1", secondary: "#ffffff", reputation: 1, strength: 59, academy: 3 },
  // Recém-chegados: Inter San Carlos divide o Carlos Ugalde com o San Carlos; Escorpiones joga no Rafael Bolaños.
  { id: "inter-san-carlos", name: "Inter San Carlos", shortName: "Inter San Carlos", abbr: "ISC", city: "Ciudad Quesada", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#0f8a3c", secondary: "#f6d300", reputation: 1, strength: 58, academy: 1 },
  { id: "escorpiones-belen", name: "Escorpiones de Belén Fútbol Club", shortName: "Escorpiones", abbr: "ESC", city: "Belén", countryId: "costa-rica", leagueId: "costa-rica-primera", primary: "#f2c300", secondary: "#1f4ea1", reputation: 1, strength: 57, academy: 2 },
];
