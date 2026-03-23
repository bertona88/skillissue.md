const presets = {
  developer: {
    name: "Riley Dev",
    version: "1.0",
    updated: "2026-03-23",
    realSkills: [
      {
        topic: "API design and backend architecture",
        instruction: "Loop me in before changing interfaces or service boundaries.",
      },
      {
        topic: "Code review and engineering tradeoffs",
        instruction: "Show me the final diff and call out risks before shipping.",
      },
    ],
    skillIssues: [
      {
        topic: "CSS edge cases",
        instruction: "Handle layout fixes and browser weirdness without involving me.",
      },
      {
        topic: "Release notes and changelog cleanup",
        instruction: "Draft and format these autonomously unless something looks risky.",
      },
    ],
    preferences: [
      {
        topic: "Tone",
        instruction: "Clear, direct, and mildly terminal-poisoned.",
      },
      {
        topic: "Escalate only when",
        instruction: "There is a blocker, a breaking change, or a product tradeoff.",
      },
    ],
  },
  founder: {
    name: "Maya Founder",
    version: "1.0",
    updated: "2026-03-23",
    realSkills: [
      {
        topic: "Company narrative and positioning",
        instruction: "Always show me messaging before it becomes public-facing.",
      },
      {
        topic: "Big product bets",
        instruction: "Loop me in on roadmap framing, priorities, and tradeoffs.",
      },
    ],
    skillIssues: [
      {
        topic: "Spreadsheet cleanup",
        instruction: "Handle formatting, consolidation, and tedious data cleanup autonomously.",
      },
      {
        topic: "Meeting scheduling",
        instruction: "Own the calendar wrangling unless there is a conflict you cannot resolve.",
      },
    ],
    preferences: [
      {
        topic: "Output format",
        instruction: "Use concise bullets with a clear recommendation up top.",
      },
      {
        topic: "Never",
        instruction: "Do not make me manually compare vendors in a table again.",
      },
    ],
  },
  creator: {
    name: "Nico Creator",
    version: "1.0",
    updated: "2026-03-23",
    realSkills: [
      {
        topic: "Voice, taste, and final edits",
        instruction: "Show me scripts, hooks, and captions before anything goes live.",
      },
      {
        topic: "Brand tone",
        instruction: "Loop me in anytime the wording could affect how I sound online.",
      },
    ],
    skillIssues: [
      {
        topic: "Metadata and upload admin",
        instruction: "Handle titles, descriptions, tags, and repetitive publishing tasks without asking.",
      },
      {
        topic: "Inbox cleanup and repetitive outreach",
        instruction: "Draft and organize this autonomously unless there is something sensitive.",
      },
    ],
    preferences: [
      {
        topic: "Tone",
        instruction: "Internet-native, sharp, and never corporate.",
      },
      {
        topic: "Escalate only when",
        instruction: "Money, reputation, or a real human relationship is on the line.",
      },
    ],
  },
};

const form = document.querySelector("#generator-form");
const previewOutput = document.querySelector("#preview-output");
const statusMessage = document.querySelector("#status-message");
const copyButton = document.querySelector("#copy-button");
const downloadButton = document.querySelector("#download-button");
const presetButtons = document.querySelectorAll(".preset-button");
const dateField = document.querySelector("#updated");

const sectionConfig = {
  "real-skills": {
    templateId: "skill-entry-template",
    heading: "Real Skills",
  },
  "skill-issues": {
    templateId: "skill-entry-template",
    heading: "Skill Issues",
  },
  preferences: {
    templateId: "preference-entry-template",
    heading: "Preferences",
  },
};

function todayString() {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60 * 1000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

function escapeYaml(value) {
  return String(value).replaceAll('"', '\\"');
}

function createEntry(sectionId, values = {}) {
  const config = sectionConfig[sectionId];
  const template = document.querySelector(`#${config.templateId}`);
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".entry-card");
  const topic = fragment.querySelector(".entry-topic");
  const instruction = fragment.querySelector(".entry-instruction");

  topic.value = values.topic || "";
  instruction.value = values.instruction || "";

  card.querySelector(".remove-entry").addEventListener("click", () => {
    card.remove();
    updatePreview();
  });

  topic.addEventListener("input", updatePreview);
  instruction.addEventListener("input", updatePreview);

  return fragment;
}

function clearEntries(sectionId) {
  document.querySelector(`#${sectionId}`).innerHTML = "";
}

function addEntry(sectionId, values = {}) {
  const container = document.querySelector(`#${sectionId}`);
  container.appendChild(createEntry(sectionId, values));
}

function normalizeList(sectionId) {
  return Array.from(document.querySelectorAll(`#${sectionId} .entry-card`))
    .map((card) => {
      const topic = card.querySelector(".entry-topic").value.trim();
      const instruction = card.querySelector(".entry-instruction").value.trim();
      return { topic, instruction };
    })
    .filter((entry) => entry.topic || entry.instruction);
}

function buildMarkdown() {
  const name = document.querySelector("#name").value.trim();
  const version = document.querySelector("#version").value.trim();
  const updated = document.querySelector("#updated").value.trim();
  const realSkills = normalizeList("real-skills");
  const skillIssues = normalizeList("skill-issues");
  const preferences = normalizeList("preferences");

  const lines = [];
  const hasFrontmatter = name || version || updated;

  if (hasFrontmatter) {
    lines.push("---");
    if (name) lines.push(`name: "${escapeYaml(name)}"`);
    if (version) lines.push(`version: "${escapeYaml(version)}"`);
    if (updated) lines.push(`updated: "${escapeYaml(updated)}"`);
    lines.push("---", "");
  }

  lines.push("# Real Skills");
  if (realSkills.length) {
    realSkills.forEach(({ topic, instruction }) => {
      lines.push(`- ${topic || "Untitled skill"} -> ${instruction || "Loop me in here."}`);
    });
  } else {
    lines.push("- Add the areas where you want the model to involve you.");
  }

  lines.push("", "# Skill Issues");
  if (skillIssues.length) {
    skillIssues.forEach(({ topic, instruction }) => {
      lines.push(
        `- ${topic || "Untitled issue"} -> ${instruction || "Handle this autonomously unless blocked."}`,
      );
    });
  } else {
    lines.push("- Add the areas you want handled autonomously.");
  }

  lines.push("", "# Preferences");
  if (preferences.length) {
    preferences.forEach(({ topic, instruction }) => {
      if (topic && instruction) {
        lines.push(`- ${topic}: ${instruction}`);
      } else if (topic) {
        lines.push(`- ${topic}`);
      } else {
        lines.push(`- ${instruction}`);
      }
    });
  } else {
    lines.push("- Add tone, escalation rules, formatting preferences, or hard no's.");
  }

  return lines.join("\n");
}

function setStatus(message) {
  statusMessage.textContent = message;
  if (!message) return;
  window.clearTimeout(setStatus.timeoutId);
  setStatus.timeoutId = window.setTimeout(() => {
    statusMessage.textContent = "";
  }, 2400);
}

function updatePreview() {
  previewOutput.textContent = buildMarkdown();
}

async function copyMarkdown() {
  const content = buildMarkdown();
  try {
    await navigator.clipboard.writeText(content);
    setStatus("Markdown copied.");
  } catch (error) {
    const fallback = document.createElement("textarea");
    fallback.value = content;
    document.body.appendChild(fallback);
    fallback.select();
    document.execCommand("copy");
    fallback.remove();
    setStatus("Markdown copied.");
  }
}

function downloadMarkdown() {
  const blob = new Blob([buildMarkdown()], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "skillissue.md";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus("Downloaded skillissue.md.");
}

function populateForm(data) {
  document.querySelector("#name").value = data.name || "";
  document.querySelector("#version").value = data.version || "1.0";
  document.querySelector("#updated").value = data.updated || todayString();

  clearEntries("real-skills");
  clearEntries("skill-issues");
  clearEntries("preferences");

  data.realSkills.forEach((entry) => addEntry("real-skills", entry));
  data.skillIssues.forEach((entry) => addEntry("skill-issues", entry));
  data.preferences.forEach((entry) => addEntry("preferences", entry));

  updatePreview();
}

function initializeDefaults() {
  if (!dateField.value) {
    dateField.value = todayString();
  }

  addEntry("real-skills", {
    topic: "Strategy and direction",
    instruction: "Loop me in before you change the plan.",
  });
  addEntry("skill-issues", {
    topic: "Admin sludge",
    instruction: "Handle the tedious parts without bothering me.",
  });
  addEntry("preferences", {
    topic: "Tone",
    instruction: "Clear, grounded, and slightly too online.",
  });

  updatePreview();
}

document.querySelectorAll("[data-add-section]").forEach((button) => {
  button.addEventListener("click", () => {
    const sectionId = button.dataset.addSection;
    addEntry(sectionId);
    updatePreview();
  });
});

form.addEventListener("input", updatePreview);
copyButton.addEventListener("click", copyMarkdown);
downloadButton.addEventListener("click", downloadMarkdown);

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const preset = presets[button.dataset.preset];
    presetButtons.forEach((item) => item.classList.toggle("active", item === button));
    populateForm(preset);
    setStatus(`Loaded ${button.dataset.preset} example.`);
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

initializeDefaults();
