import type { Club } from "./game-data";

// Elencos da Thai League 1 na temporada 2026/27.
// As forças e reputações são valores de balanceamento do Futbobo, não avaliações oficiais.
// Muangthong United, Nakhon Ratchasima e Kanchanaburi Power caíram; Sisaket United, Rasisalai United e Pattani subiram.
export const THAILAND_CLUBS: Club[] = [
  // Buriram, campeão de 2025/26, segue como a potência da liga; Port, Bangkok United e BG Pathum vêm atrás.
  { id: "buriram-united", name: "Buriram United Football Club", shortName: "Buriram United", abbr: "BUR", city: "Buriram", countryId: "tailandia", leagueId: "thai-league-1", primary: "#0d2c6c", secondary: "#f2a900", reputation: 3, strength: 72, academy: 4 },
  { id: "port-fc-thailand", name: "Port Football Club", shortName: "Port", abbr: "POR", city: "Bangcoc", countryId: "tailandia", leagueId: "thai-league-1", primary: "#f26522", secondary: "#1d3c8f", reputation: 2, strength: 68, academy: 3 },
  // Bangkok United e BG Pathum dividem o True BG Stadium, em Thanyaburi.
  { id: "bangkok-united", name: "Bangkok United Football Club", shortName: "Bangkok United", abbr: "BKU", city: "Pathum Thani", countryId: "tailandia", leagueId: "thai-league-1", primary: "#e2231a", secondary: "#ffffff", reputation: 2, strength: 67, academy: 3 },
  { id: "bg-pathum-united", name: "BG Pathum United Football Club", shortName: "BG Pathum", abbr: "BGP", city: "Pathum Thani", countryId: "tailandia", leagueId: "thai-league-1", primary: "#1e4fc2", secondary: "#ffffff", reputation: 2, strength: 66, academy: 3 },
  { id: "ratchaburi-fc", name: "Ratchaburi Football Club", shortName: "Ratchaburi", abbr: "RAT", city: "Ratchaburi", countryId: "tailandia", leagueId: "thai-league-1", primary: "#f47b20", secondary: "#1b2a5c", reputation: 2, strength: 65, academy: 2 },
  { id: "chiangrai-united", name: "Chiangrai United Football Club", shortName: "Chiangrai United", abbr: "CRU", city: "Chiang Rai", countryId: "tailandia", leagueId: "thai-league-1", primary: "#f47b20", secondary: "#111111", reputation: 2, strength: 63, academy: 3 },
  { id: "pt-prachuap", name: "PT Prachuap Football Club", shortName: "PT Prachuap", abbr: "PTP", city: "Prachuap Khiri Khan", countryId: "tailandia", leagueId: "thai-league-1", primary: "#f37021", secondary: "#111111", reputation: 1, strength: 63, academy: 2 },
  { id: "chonburi-fc", name: "Chonburi Football Club", shortName: "Chonburi", abbr: "CHO", city: "Chonburi", countryId: "tailandia", leagueId: "thai-league-1", primary: "#0057b8", secondary: "#ffffff", reputation: 2, strength: 62, academy: 4 },
  { id: "ayutthaya-united", name: "Ayutthaya United Football Club", shortName: "Ayutthaya United", abbr: "AYU", city: "Ayutthaya", countryId: "tailandia", leagueId: "thai-league-1", primary: "#1b2a5c", secondary: "#c8a24a", reputation: 1, strength: 62, academy: 2 },
  { id: "lamphun-warriors", name: "Lamphun Warriors Football Club", shortName: "Lamphun Warriors", abbr: "LAM", city: "Lamphun", countryId: "tailandia", leagueId: "thai-league-1", primary: "#ffffff", secondary: "#f26b21", reputation: 1, strength: 61, academy: 2 },
  { id: "uthai-thani-fc", name: "Uthai Thani Football Club", shortName: "Uthai Thani", abbr: "UTH", city: "Uthai Thani", countryId: "tailandia", leagueId: "thai-league-1", primary: "#d71920", secondary: "#111111", reputation: 1, strength: 61, academy: 2 },
  { id: "sukhothai-fc", name: "Sukhothai Football Club", shortName: "Sukhothai", abbr: "SUK", city: "Sukhothai", countryId: "tailandia", leagueId: "thai-league-1", primary: "#a6192e", secondary: "#111111", reputation: 1, strength: 60, academy: 2 },
  { id: "rayong-fc", name: "Rayong Football Club", shortName: "Rayong", abbr: "RAY", city: "Rayong", countryId: "tailandia", leagueId: "thai-league-1", primary: "#4fb3e8", secondary: "#1b2a5c", reputation: 1, strength: 59, academy: 2 },
  // Promovidos: Sisaket United volta após 14 anos; Rasisalai (de Rasi Salai, mas mandante em Sisaket) estreia na elite.
  { id: "sisaket-united", name: "Sisaket United Football Club", shortName: "Sisaket United", abbr: "SSK", city: "Sisaket", countryId: "tailandia", leagueId: "thai-league-1", primary: "#f37021", secondary: "#ffffff", reputation: 1, strength: 58, academy: 2 },
  { id: "pattani-fc", name: "Pattani Football Club", shortName: "Pattani", abbr: "PAT", city: "Pattani", countryId: "tailandia", leagueId: "thai-league-1", primary: "#0f8a3c", secondary: "#f6d300", reputation: 1, strength: 57, academy: 2 },
  { id: "rasisalai-united", name: "Rasisalai United Football Club", shortName: "Rasisalai United", abbr: "RSL", city: "Rasi Salai", countryId: "tailandia", leagueId: "thai-league-1", primary: "#6cb4e4", secondary: "#1b2a5c", reputation: 1, strength: 56, academy: 1 },
];
