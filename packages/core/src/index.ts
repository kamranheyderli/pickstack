export * from "./types";
export { categoryOrder, singleSelectCategories } from "./categories";
export { frameworks, getFramework } from "./frameworks";
export {
  devPorts,
  frameworkCatalog,
  type FrameworkInfo,
} from "./frameworks/catalog";
export { getModule, modules } from "./modules";
export { generate, createCtx, type GenerateOptions } from "./engine/generate";
export {
  mergePackageJson,
  planAdd,
  type AddPlan,
  type FileAction,
  type PlannedFile,
} from "./engine/add";
export { MANIFEST_PATH, parseManifest, type Manifest } from "./engine/manifest";
export { sha256 } from "./engine/hash";
export {
  validate,
  blockerFor,
  requiredOneOf,
  toProjectName,
  type ValidationResult,
} from "./engine/validate";
export { resolve } from "./engine/resolve";
export { installCommand, runCommand } from "./engine/finalize";
export { cliPackage, createCommand, startCommand } from "./engine/command";
export { formatFiles } from "./engine/format";
export { knownGoodRanges, knownGoodVersion } from "./versions/known-good";
export { toZip } from "./output/zip";
export { getPreset, presets, type Preset } from "./presets";
export { getTradeoffs, tradeoffs, type Tradeoffs } from "./tradeoffs";
export { frameworkTradeoffs } from "./framework-tradeoffs";
