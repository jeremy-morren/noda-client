// Undoes update-nodatime.ts if regenerating changed nothing but the pin, so export.yml opens no pull request.
// Usage: node tools/restore-unchanged-pin.ts
import { git, program } from "noda-scripts/ci";

program.description("Restores the pinned NodaTime if no generated file changed.").parse();

// The lock file follows the pin: it lists NodaTime's own dependencies.
const pin = ["tools/nodatime-ref.txt", "tools/NodaJs.Tools/packages.lock.json"];
const root = git().cwd((await git().revparse(["--show-toplevel"])).trim());
const changed = (await root.status(["--untracked-files=all"])).files.map((f) => f.path);
const generated = changed.filter((f) => !pin.includes(f));
if (generated.length > 0) {
  console.log(`${generated.length} files changed: keeping the new pin.`);
} else if (changed.length > 0) {
  await root.checkout(["HEAD", "--", ...changed]);
  console.log("No generated file changed: restored the pin.");
} else {
  console.log("Nothing changed.");
}
