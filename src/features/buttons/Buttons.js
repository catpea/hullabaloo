export default class Buttons {

  constructor(configuration, system) {
    for (const [selector, event] of Object.entries(configuration)) {


      if (!event.includes(':')) {
        console.error(
          `Buttons: the event "${event}" for selector "${selector}" doesn't look right.\n` +
          `Events should be written as "namespace:action", for example "say:hello".\n` +
          `Check your declare({ buttons: { "${selector}": "${event}" } }) and add a colon.`
        );
        continue;
      }

      let el;
      try {
        el = document.querySelector(selector);
      } catch {
        console.error(
          `Buttons: "${selector}" is not a valid CSS selector.\n` +
          `Try something like "button#hello", ".my-button", or "[data-action='greet']".\n` +
          `Check your declare({ buttons: { "${selector}": "${event}" } }) for typos.`
        );
        continue;
      }

      if (!el) {
        console.error(
          `Buttons: could not find an element on the page matching "${selector}".\n` +
          `Make sure the HTML element exists before this plugin starts, and that the selector is spelled correctly.\n` +
          `Check your declare({ buttons: { "${selector}": "${event}" } }).`
        );
        continue;
      }

      const handler = () => system.emit(event);
      el.addEventListener('click', handler);
      system.disposables.add(() => el.removeEventListener('click', handler));

    }
  }

}
