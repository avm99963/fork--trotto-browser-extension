export class Api {
  constructor() {
    this.runtime = {
      onInstalled: {
        addListener: browser.runtime.onInstalled.addListener
      }
    };

    this.storage = {
      onChanged: {
        addListener: browser.storage.onChanged.addListener
      },
      managed: {
        get: browser.storage.managed.get
      },
      local: {
        get: browser.storage.sync.get,
        set: browser.storage.sync.set,
      },
    };

    this.declarativeNetRequest = {
      getDynamicRules: browser.declarativeNetRequest.getDynamicRules,
      updateDynamicRules: browser.declarativeNetRequest.updateDynamicRules,
    };

    this.tabs = {
      query: browser.tabs.query,
      create: browser.tabs.create,
      remove: browser.tabs.remove,
      update: browser.tabs.update,
      onUpdated: {
        addListener: browser.tabs.onUpdated.addListener
      }
    };
  }
}
