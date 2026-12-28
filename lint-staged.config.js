export default {
  '*': [
    'node node_modules/prettier/bin/prettier.cjs --write --ignore-unknown',
    // Run the full suite once without appending staged filenames to the command.
    () => 'node --run check',
  ],
}
