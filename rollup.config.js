import resolve from 'rollup-plugin-node-resolve';
import commonjs from 'rollup-plugin-commonjs';
import babel from 'rollup-plugin-babel';
import postcss from 'rollup-plugin-postcss';
import uglify from 'rollup-plugin-uglify';
import autoprefixer from 'autoprefixer';
import cssnano from 'cssnano';
import sass from 'sass';
import { pathToFileURL } from 'url';
import pkg from './package.json';

const sassLoader = {
  name: 'sass',
  test: /\.s[ac]ss$/,
  process({ code }) {
    const result = sass.compileString(code, {
      url: pathToFileURL(this.id),
      syntax: /\.sass$/.test(this.id) ? 'indented' : 'scss',
      sourceMap: Boolean(this.sourceMap)
    });

    return {
      code: result.css,
      map: result.sourceMap
    };
  }
};

const transformStyles = postcss({
  extract: 'dist/aos.css',
  loaders: [sassLoader],
  plugins: [autoprefixer, cssnano]
});

const input = 'src/js/aos.js';

export default [
  {
    input,
    output: {
      file: pkg.browser,
      name: 'AOS',
      format: 'umd',
      sourcemap: process.env.NODE_ENV === 'dev'
    },
    plugins: [
      transformStyles,
      resolve(),
      commonjs(),
      babel({
        exclude: ['node_modules/**']
      }),
      uglify()
    ]
  },
  {
    input,
    external: Object.keys(pkg.dependencies),
    output: [
      { file: pkg.main, format: 'cjs' },
      { file: pkg.module, format: 'es' }
    ],
    plugins: [
      transformStyles,
      babel({
        exclude: ['node_modules/**']
      })
    ]
  }
];
