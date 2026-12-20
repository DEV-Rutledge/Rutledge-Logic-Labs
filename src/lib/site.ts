export const RUTLEDGE_URL = "https://rutledgelogic.com";
export const SITE_URL = "https://labs.rutledgelogic.com";
export const REPO_URL = "https://github.com/DEV-Rutledge/Rutledge-Logic-Labs";
export const GITHUB_ORG_URL = "https://github.com/DEV-Rutledge";

/** "Follow along" links. Add Rutledge Logic's social accounts here once Ryan confirms the URLs. */
export const FOLLOW_LINKS: { label: string; href: string }[] = [
  { label: "GitHub", href: GITHUB_ORG_URL },
  { label: "Rutledge Logic", href: RUTLEDGE_URL },
];

export const TYPE_LABELS = {
  app: "App",
  workflow: "Workflow",
  widget: "Widget",
  template: "Template",
  plugin: "Plugin",
} as const;
