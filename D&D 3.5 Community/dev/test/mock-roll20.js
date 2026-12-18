'use strict';
/* Mock minimo das APIs de sheet worker do Roll20 para rodar os modulos em Node.
   getAttrs/setAttrs sao sincronos aqui: os testes ficam deterministicos. */

// o Roll20 expoe o underscore como global; a ficha usa isso em TheAaronSheet.js
global._ = require('underscore');

const state = {
  attrs: {},
  writes: {},
  handlers: {},
  sections: {},
};

function reset(values) {
  state.attrs = Object.assign({}, values);
  state.writes = {};
}

global.getAttrs = function (names, cb) {
  const out = {};
  names.forEach(function (n) {
    out[n] = state.attrs[n];
  });
  cb(out);
};

global.setAttrs = function (obj, opts, cb) {
  if (typeof opts === 'function') {
    cb = opts;
    opts = {};
  }
  Object.keys(obj).forEach(function (k) {
    state.attrs[k] = obj[k];
    state.writes[k] = obj[k];
  });
  if (typeof cb === 'function') {
    cb();
  }
};

global.on = function (events, fn) {
  events.split(/\s+/).forEach(function (e) {
    if (!e) {
      return;
    }
    (state.handlers[e] = state.handlers[e] || []).push(fn);
  });
};

global.getSectionIDs = function (section, cb) {
  cb(state.sections[section] || []);
};

global.removeRepeatingRow = function (row) {
  Object.keys(state.attrs).forEach(function (k) {
    if (k.indexOf(row + '_') === 0) {
      delete state.attrs[k];
    }
  });
};

global.sendChat = function () {};

global.getTranslationByKey = function (key) {
  return key;
};

/* dispara os handlers registrados para um evento (ex.: 'change:class-favored') */
function fire(event, sourceType) {
  const fns = state.handlers[event] || [];
  fns.forEach(function (fn) {
    fn({
      sourceAttribute: event.replace(/^change:/, ''),
      sourceType: sourceType || 'player',
      previousValue: '',
      newValue: '',
    });
  });
  return fns.length;
}

module.exports = {state: state, reset: reset, fire: fire};
