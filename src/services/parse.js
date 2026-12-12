import Parse from "parse";

// Connect to Back4App
const settings = import.meta.env || {};
export const configured = Boolean(
  settings.VITE_PARSE_APP_ID && settings.VITE_PARSE_JS_KEY,
);
if (configured) {
  Parse.initialize(settings.VITE_PARSE_APP_ID, settings.VITE_PARSE_JS_KEY);
  Parse.serverURL = "https://parseapi.back4app.com";
}

export default Parse;
