import { readFile } from "node:fs/promises";
import ghpages from "gh-pages";

// Publish Vite's static output only. Never replace the custom domain with
// the default repository URL: the texture paths expect a site at the root.
const domain = (await readFile("dist/CNAME", "utf8")).trim();
if (domain !== "procedural.aaronik.com") {
  throw new Error("Unexpected Pages domain. Check public/CNAME and rebuild.");
}

const options = { dotfiles: true, nojekyll: true };
if (process.env.GITHUB_ACTIONS) {
  options.user = {
    name: "github-actions[bot]",
    email: "41898282+github-actions[bot]@users.noreply.github.com",
  };
}

await ghpages.publish("dist", options, (error) => {
  if (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  console.log(`Published dist to gh-pages for https://${domain}/`);
});
