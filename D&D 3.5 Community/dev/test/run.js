'use strict';
/* Entry do harness: instala o mock ANTES de carregar os modulos da ficha. */
require('./mock-roll20.js');
require('./tests.js').run();
