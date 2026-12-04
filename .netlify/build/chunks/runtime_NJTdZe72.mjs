// node_modules/.pnpm/astro@7.4.2_@netlify+blobs@10.7.13_supports-color@7.2.0__@types+node@26.2.0_esbuild@0.2_a4389db31c35a320751ddfadf3cd46bc/node_modules/astro/dist/env/runtime.js
var _getEnv = (key) => process.env[key];
function setGetEnv(fn) {
	_getEnv = fn;
	_onSetGetEnv();
}
var _onSetGetEnv = () => {};
function setOnSetGetEnv(fn) {
	_onSetGetEnv = fn;
}
function getEnv(...args) {
	return _getEnv(...args);
}
export { setGetEnv as n, setOnSetGetEnv as r, getEnv as t };
