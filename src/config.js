// the value of `__DEFAULT_INSTANCE__` is set by webpack according to the `instance` argument provided
// to `yarn dev` or `yarn build`
export const DEFAULT_INSTANCE = __DEFAULT_INSTANCE__;
const TROTTO_INSTANCE_KEY = "trottoInstanceUrl";

export class Config {
  constructor(api) {
    this.api = api;
  }

  async getInstanceUrl() {
    const config = await this.api.storage.local.get(TROTTO_INSTANCE_KEY);
    return config[TROTTO_INSTANCE_KEY] || DEFAULT_INSTANCE;
  }

  async setInstanceUrl(url) {
    return await this.api.storage.local.set({ [TROTTO_INSTANCE_KEY]: url });
  }

  async onInstanceUrlChange(callback) {
    this.api.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === "local" && changes[TROTTO_INSTANCE_KEY] !== undefined) {
        callback(changes[TROTTO_INSTANCE_KEY].newValue);
      }
    });
  }
}
