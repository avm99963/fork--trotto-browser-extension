import { Config, DEFAULT_INSTANCE } from "../config";

const SHORTCUTS = [
  {
    shortUrl: "go/",
    destinationPrefix: "",
    ruleId: 1,
  },
  {
    shortUrl: "b/",
    destinationPrefix: "b/",
    ruleId: 2,
  },
];

export class Background {
  constructor(apiImplementation) {
    this.api = apiImplementation;
    this.config = new Config(apiImplementation);
  }

  run() {
    this.setUpRedirect();
    this.registerListeners();
  }

  registerListeners() {
    this.config.onInstanceUrlChange(this.setUpRedirect.bind(this));

    this.api.runtime.onInstalled.addListener(this.handleInstall.bind(this));

    this.api.storage.onChanged.addListener(this.handleStorageChange.bind(this));
  }

  async setUpRedirect() {
    const instanceUrl = await this.config.getInstanceUrl();

    const existingRules = await this.api.declarativeNetRequest.getDynamicRules();

    await this.api.declarativeNetRequest.updateDynamicRules({
      addRules: SHORTCUTS.map((shortcut) => {
        return {
          id: shortcut.ruleId,
          action: {
            type: "redirect",
            redirect: {
              regexSubstitution: `${instanceUrl}/${shortcut.destinationPrefix}\\2?s=crx&sc=\\1`,
            },
          },
          condition: {
            resourceTypes: ["main_frame"],
            regexFilter: `^(https?)://${shortcut.shortUrl}(.*)$`,
          },
        };
      }),
      removeRuleIds: existingRules.map(rule => rule.id),
    });
  }

  async handleInstall(details) {
    this.storeInstanceUrl();

    if (details.reason !== "install") return;

    const instanceUrl = await this.getManagedInstanceUrlAsync();
    if (instanceUrl !== DEFAULT_INSTANCE) return;

    for (const shortcut of SHORTCUTS) {
      const tabs = await this.api.tabs.query({ active: true });
      const createArgs = {
        url: `https://${shortcut.shortUrl}`,
      };

      if (tabs.length === 1) {
        createArgs.index = tabs[0].index + 1;
      }

      const newTab = this.api.tabs.create(createArgs);

      this.api.tabs.onUpdated.addListener((tabId, changeInfo) => {
        if (tabId !== newTab.id) return;

        if (changeInfo.status === "loading") this.api.tabs.remove(newTab.id);
      });
    }
  }

  handleStorageChange(_, namespace) {
    if (namespace === "managed") {
      this.storeInstanceUrl();
    }
  }

  getManagedInstanceUrlAsync() {
    return new Promise((resolve) => {
      this.api.storage.managed.get(["TrottoInstanceUrl"]).then((result) => {
        resolve(result.TrottoInstanceUrl || DEFAULT_INSTANCE);
      });
    });
  }

  storeInstanceUrl() {
    const store = (url) => this.config.setInstanceUrl(url);

    try {
      this.api.storage.managed.get(["TrottoInstanceUrl"]).then((result) => {
        store(result.TrottoInstanceUrl || DEFAULT_INSTANCE);
      });
    } catch (e) {
      store(DEFAULT_INSTANCE);
    }
  }
}
