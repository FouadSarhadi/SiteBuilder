// Ordered post-render callbacks. Register once, after the consumer's DOM is ready.
// Keep synchronous order and error propagation; no asynchronous dispatch or global event bus.
const afterHooks = new Map();
function registerAfter(phase, id, callback) {
  if (typeof callback !== 'function') throw new TypeError('Invalid callback: '+phase+'/'+id);
  if (!afterHooks.has(phase)) afterHooks.set(phase, new Map());
  const callbacks = afterHooks.get(phase);
  if (callbacks.has(id)) throw new Error('Duplicate callback: '+phase+'/'+id);
  callbacks.set(id, callback);
}
function runAfter(phase, ...args) {
  for (const callback of afterHooks.get(phase)?.values() || []) callback(...args);
}
