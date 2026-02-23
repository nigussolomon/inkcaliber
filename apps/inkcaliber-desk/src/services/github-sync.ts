import { invoke } from "@tauri-apps/api/core";

const CONFIG_KEY = "inkcaliber.github.sync.config";

type GitHubSyncConfig = {
  accessToken: string;
  repoName: string;
};

type SyncResult = {
  ok: boolean;
  message: string;
};

const getConfig = (): GitHubSyncConfig | null => {
  const raw = localStorage.getItem(CONFIG_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as GitHubSyncConfig;
    if (!parsed.accessToken || !parsed.repoName) return null;
    return parsed;
  } catch {
    return null;
  }
};

const setConfig = (config: GitHubSyncConfig) => {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
};

const promptForConfig = (): GitHubSyncConfig | null => {
  const token = window.prompt("GitHub Personal Access Token (needs repo scope):")?.trim();
  if (!token) return null;

  const repoName = window.prompt("Private repository name to sync with:", "inkcaliber-sync")?.trim();
  if (!repoName) return null;

  const config = { accessToken: token, repoName };
  setConfig(config);
  return config;
};

export const syncPathToGitHub = async (itemPath: string): Promise<SyncResult> => {
  const existing = getConfig();
  const config = existing ?? promptForConfig();

  if (!config) {
    throw new Error("GitHub sync cancelled.");
  }

  try {
    const result = await invoke<SyncResult>("sync_to_github", {
      request: {
        accessToken: config.accessToken,
        repoName: config.repoName,
        itemPath,
      },
    });

    return result;
  } catch (error: any) {
    const message = String(error);
    if (message.toLowerCase().includes("auth failed")) {
      localStorage.removeItem(CONFIG_KEY);
    }
    throw error;
  }
};

export const resetGitHubSyncConfig = () => {
  localStorage.removeItem(CONFIG_KEY);
};
