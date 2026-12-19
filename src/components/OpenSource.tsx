import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { Arrow } from "./Interface";

const highlights = [
  ["Tuhin-SnapD/codemind", "22", "Classify Python methods by their nearest enclosing definition"],
  ["metraflaxtech-png/branchweft", "7", "Test default merge-base selection with detached HEAD"],
  ["Tuhin-SnapD/codemind", "21", "Fix startup with the example local roots setting"],
].map(([project, number, title]) => ({ project, number, title, status: "View PR" }));

// Read only the profile workflow's linked PR rows. Keep local links if offline.
function readPulls(markdown: string) {
  const section = markdown.split("<!-- OPEN-SOURCE:START -->")[1]?.split("<!-- OPEN-SOURCE:END -->")[0] ?? "";
  const row = /^\| .*? \| \[(.+) #(\d+)\]\(https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/\2\) \| (Open|Merged|Closed \(unmerged\)) \|\s*$/gm;
  const decoder = document.createElement("textarea");
  return Array.from(section.matchAll(row), ([, title, number, project, status]) => {
    decoder.innerHTML = title.replaceAll("<", "&lt;");
    return { project, number, title: decoder.value, status };
  }).slice(0, 6);
}

export default function OpenSource() {
  const [pulls, setPulls] = useState(highlights);
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://raw.githubusercontent.com/Vaibhavmohanty25/Vaibhavmohanty25/main/README.md", { signal: controller.signal })
      .then(response => response.ok ? response.text() : "")
      .then(text => {
        const recent = readPulls(text);
        if (recent.length) setPulls(recent);
      })
      .catch(() => { /* The static links remain usable. */ });
    return () => controller.abort();
  }, []);

  return <section className="oss section-pad" id="open-source" aria-labelledby="oss-title">
    <div className="section-heading">
      <div><p className="eyebrow">03 / GITHUB CONTRIBUTIONS</p>
        <h2 id="oss-title">Open <em>source.</em></h2></div>
      <a className="text-link" href={profile.github + "#open-source-contributions"}>VIEW ON GITHUB <Arrow diagonal /></a>
    </div>
    <div className="oss-row oss-labels mono"><span>PROJECT</span><span>CONTRIBUTION</span><span>STATUS</span></div>
    {pulls.map(({ project, number, title, status }) =>
      <a className="oss-row" key={project + number} href={"https://github.com/" + project + "/pull/" + number}>
        <span className="mono">{project}</span>
        <strong>{title} <small>#{number}</small></strong>
        <span className="mono oss-status" data-status={status}>{status} <Arrow diagonal /></span>
      </a>)}
    <aside>
      <h3>Bug reports and triage</h3>
      <p><a href="https://github.com/theskumar/python-dotenv/issues/793">python-dotenv #793 ↗</a> I reproduced a Windows configuration bug where two settings pointed to different hosts despite referencing the same variable.</p>
      <p><a href="https://github.com/Tuhin-SnapD/codemind/issues/12">CodeMind #12 ↗</a> I traced incorrect Python method labels to a capitalization check and wrote three regression tests.</p>
    </aside>
  </section>;
}
