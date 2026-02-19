export default class Regions {

  constructor(configuration, system) {
    if (configuration === null || typeof configuration !== 'object' || Array.isArray(configuration)) {
      console.error(
        `Regions: the value you passed to regions: should be a collection of names and selectors, like this:\n\n` +
        `  regions: { hello: '#helloRegion', sidebar: '#sidebar' }\n\n` +
        `You passed: ${JSON.stringify(configuration)}\n` +
        `Make sure you are using curly braces { } with a name on the left and a CSS selector on the right.`
      );
      return;
    }

    if (!system.region) system.region = {};

    for (const [name, selector] of Object.entries(configuration)) {
      if (typeof selector !== 'string' || selector.trim() === '') {
        console.error(
          `Regions: the selector for "${name}" should be a CSS selector string like "#myDiv" or ".myClass".\n` +
          `You passed: ${JSON.stringify(selector)}\n\n` +
          `Check your declare({ regions: { "${name}": "${selector}" } }) and make sure it is a text string inside quotes.`
        );
        continue;
      }

      let el;
      try {
        el = document.querySelector(selector);
      } catch {
        console.error(
          `Regions: "${selector}" is not a valid CSS selector.\n` +
          `Try something like "#myDiv", ".myClass", or "section > header".\n` +
          `Check your declare({ regions: { "${name}": "${selector}" } }) for typos.`
        );
        continue;
      }

      if (!el) {
        console.error(
          `Regions: could not find an element on the page matching "${selector}" for region "${name}".\n` +
          `Make sure the HTML element exists before this plugin starts, and that the selector is spelled correctly.\n` +
          `Check your declare({ regions: { "${name}": "${selector}" } }).`
        );
        continue;
      }

      system.region[name] = el;
    }
  }

}
