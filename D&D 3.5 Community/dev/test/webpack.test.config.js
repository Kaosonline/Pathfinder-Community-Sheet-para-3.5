const path = require('path');

module.exports = {
  mode: 'development',
  target: 'node',
  devtool: false,
  entry: path.join(__dirname, 'run.js'),
  resolve: {
    modules: [path.resolve(__dirname, '..', 'stubs'), 'node_modules'],
  },
  output: {
    path: path.join(__dirname, 'out'),
    filename: 'harness.js',
  },
};
