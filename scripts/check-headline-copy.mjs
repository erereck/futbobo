// Confere os textos das manchetes: renderiza cada tipo em vários cenários e acusa marcador
// desconhecido, texto vazio, título comprido demais e listas curtas.
//   node scripts/check-headline-copy.mjs                  (todos os arquivos de kinds/)
//   node scripts/check-headline-copy.mjs decisions titles (só esses arquivos)
//   node scripts/check-headline-copy.mjs --show final-hat-trick (imprime um exemplo renderizado)
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { loadTs } from "../tests/helpers/ts-loader.mjs";
import { sampleSeeds } from "../tests/helpers/headline-samples.mjs";

const { buildCopyCtx, fill } = loadTs("app/career/headlines/copy/context.ts");
const KINDS_DIR = "app/career/headlines/copy/kinds";

const args = process.argv.slice(2);
const showIndex = args.indexOf("--show");
const show = showIndex >= 0 ? args[showIndex + 1] : null;
const files = args.filter((arg, index) => !arg.startsWith("--") && (showIndex < 0 || index !== showIndex + 1));
const all = readdirSync(KINDS_DIR).filter((file) => file.endsWith(".ts")).map((file) => file.replace(/\.ts$/, ""));
const selected = files.length ? files : all;

const MIN = { kicker: 3, title: 6, shout: 4, subtitle: 3, lead: 3, body: 5, quote: 4, hashtags: 4 };
const MAX_LEN = { kicker: 28, title: 95, shout: 30 };
const problems = [];
let rendered = 0;

const strings = (copy) => {
  const out = [];
  const push = (field, value) => {
    if (Array.isArray(value)) value.forEach((item, index) => push(`${field}[${index}]`, item));
    else if (value && typeof value === "object") Object.entries(value).forEach(([key, item]) => push(`${field}.${key}`, item));
    else if (typeof value === "string") out.push([field, value]);
  };
  Object.entries(copy).forEach(([field, value]) => push(field, value));
  return out;
};

for (const file of selected) {
  const book = loadTs(join(KINDS_DIR, `${file}.ts`)).default;
  for (const [kind, fn] of Object.entries(book)) {
    for (const seed of sampleSeeds(kind)) {
      const ctx = buildCopyCtx(seed);
      const copy = fn(ctx);
      for (const [field, min] of Object.entries(MIN)) {
        if (!Array.isArray(copy[field]) || copy[field].length < min) problems.push(`${file}/${kind}: "${field}" precisa de pelo menos ${min} variações`);
      }
      if (!copy.fans?.home?.length || !copy.fans?.away?.length) problems.push(`${file}/${kind}: fans.home e fans.away são obrigatórios`);
      if (!copy.takes?.hype?.length || !copy.takes?.corneta?.length || !copy.takes?.analysis?.length) problems.push(`${file}/${kind}: takes incompletos`);
      if (!copy.poll?.length) problems.push(`${file}/${kind}: poll vazio`);
      for (const [field, template] of strings(copy)) {
        const raw = /^(hashtags|fans|chat)/.test(field) || field.endsWith(".who");
        const text = fill(template, ctx, raw);
        rendered += 1;
        const leftover = text.match(/\{[^}]*\}/);
        if (leftover) problems.push(`${file}/${kind} ${field}: marcador desconhecido ${leftover[0]} em "${template}"`);
        if (/undefined|NaN|null/.test(text)) problems.push(`${file}/${kind} ${field}: "${text}"`);
        if (!text.trim() && field !== "poll") problems.push(`${file}/${kind} ${field}: ficou vazio ("${template}")`);
        const base = field.split("[")[0];
        if (MAX_LEN[base] && text.length > MAX_LEN[base]) problems.push(`${file}/${kind} ${field}: ${text.length} caracteres (máx. ${MAX_LEN[base]}): "${text}"`);
        if (/(?<!\p{L})(o|a|os|as|do|da|dos|das|no|na|nos|nas|ao|à|aos|pelo|pela|de|em|por) (o|a|os|as) \p{Lu}/u.test(text)) problems.push(`${file}/${kind} ${field}: artigo dobrado ou "em o"/"de o": "${text}"`);
      }
      if (show === kind && seed.id.endsWith("-0")) {
        for (const [field, template] of strings(copy)) console.log(field.padEnd(22), fill(template, ctx, /^(hashtags|fans|chat)/.test(field)));
      }
    }
  }
}

const unique = [...new Set(problems)];
if (unique.length) {
  console.log(unique.slice(0, 80).join("\n"));
  console.log(`\n${unique.length} problema(s) em ${rendered} textos renderizados.`);
  process.exitCode = 1;
} else {
  console.log(`OK: ${rendered} textos renderizados sem problema (${selected.join(", ")}).`);
}
