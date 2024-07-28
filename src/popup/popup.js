import { Config } from "../config";

export class Popup {
  constructor(apiImplementation) {
    this.api = apiImplementation;
    this.config = new Config(apiImplementation);
  }

  async run() {
    const instanceUrl = await this.config.getInstanceUrl();
    await this.api.tabs.create({ url: instanceUrl });
    window.close();
  }
}
