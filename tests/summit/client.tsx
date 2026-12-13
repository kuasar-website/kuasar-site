import { hydrateRoot } from "react-dom/client";
import { Fixture } from "./fixture";
const locale = document.documentElement.lang === "tr" ? "tr" : "en";
const data = JSON.parse(document.getElementById("data")!.textContent!);
const root = document.getElementById("root")!;
hydrateRoot(root, <Fixture locale={locale} data={data} view={root.dataset.view === "index" ? "index" : "edition"} />);
