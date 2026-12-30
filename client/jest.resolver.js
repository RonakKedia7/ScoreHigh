// Worklets and Reanimated have native start-up code that cannot run under Jest.
// Worklets ships a resolver for its own files. Reanimated 4.7 does not, and its
// native initialiser throws, so resolve that one file to the non-native version.
const workletsResolver = require("react-native-worklets/jest/resolver.js");

module.exports = (request, options) => {
  if (
    request === "./initializers" &&
    options.basedir.includes("react-native-reanimated")
  ) {
    options = {
      ...options,
      extensions: options.extensions?.filter((ext) => !ext.includes("native")),
    };
  }

  return workletsResolver(request, options);
};
