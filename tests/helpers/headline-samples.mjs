// Os cenários de exemplo moram em app/career/headlines/samples.ts (a página /prototipo-manchetes usa os mesmos).
import { loadTs } from "./ts-loader.mjs";

const { sampleSeeds: build } = loadTs("app/career/headlines/samples.ts");

export const sampleSeeds = (kind, format) => build(kind, format);
