import { DEFAULT_INSTANCE, Config } from "../config";

export class Options {
  constructor(api) {
    this.config = new Config(api);
  }

  async setUp() {
    let input = document.getElementById("instance_url");
    input.value = await this.config.getInstanceUrl();

    let save = document.getElementById("save");
    save.onclick = () => this.config.setInstanceUrl(input.value);

    let reset = document.getElementById("reset");
    reset.onclick = () => {
      input.value = DEFAULT_INSTANCE;
      this.config.setInstanceUrl(DEFAULT_INSTANCE);
    };
  }
}
