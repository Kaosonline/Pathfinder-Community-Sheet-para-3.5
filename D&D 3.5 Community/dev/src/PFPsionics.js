'use strict';
import _ from 'underscore';
import {PFLog, PFConsole} from './PFLog';
import TAS from './TheAaronSheet.js';
import * as SWUtils from './SWUtils';
import PFConst from './PFConst';

/** updatePP - Power Points da aba Psionic.
 * total = base + bonus ; bonus = max(0, floor(mod da habilidade-chave * ML / 2))
 * restantes = total - gastos
 * @param {function} callback when done
 * @param {boolean} silently if true call SWUtils.setWrapper with silent
 */
export function updatePP(callback, silently) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  getAttrs(
    ['psionic-pp-base', 'psionic-pp-bonus', 'psionic-pp-total', 'psionic-pp-spent', 'psionic-pp-remaining',
      'psionic-ml', 'psionic-ability', 'STR-mod', 'DEX-mod', 'CON-mod', 'INT-mod', 'WIS-mod', 'CHA-mod'],
    function (v) {
      var setter = {};
      try {
        var ability = v['psionic-ability'] || 'INT-mod',
          mod = parseInt(v[ability], 10) || 0,
          ml = parseInt(v['psionic-ml'], 10) || 0,
          base = parseInt(v['psionic-pp-base'], 10) || 0,
          spent = parseInt(v['psionic-pp-spent'], 10) || 0,
          bonus = Math.max(0, Math.floor((mod * ml) / 2)),
          total = base + bonus,
          remaining = total - spent;
        if (bonus !== (parseInt(v['psionic-pp-bonus'], 10) || 0)) {
          setter['psionic-pp-bonus'] = bonus;
        }
        if (total !== (parseInt(v['psionic-pp-total'], 10) || 0)) {
          setter['psionic-pp-total'] = total;
        }
        if (remaining !== (parseInt(v['psionic-pp-remaining'], 10) || 0)) {
          setter['psionic-pp-remaining'] = remaining;
        }
      } catch (err) {
        TAS.error('PFPsionics.updatePP', err);
      } finally {
        if (_.size(setter) > 0) {
          SWUtils.setWrapper(setter, silently ? PFConst.silentParams : {}, done);
        } else {
          done();
        }
      }
    },
  );
}

/** updateRanges - alcances 3.5 a partir do ML:
 * Close = 25 + 5/2 niveis; Medium = 100 + 10/nivel; Long = 400 + 40/nivel.
 * @param {function} callback when done
 * @param {boolean} silently if true call SWUtils.setWrapper with silent
 */
export function updateRanges(callback, silently) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  getAttrs(['psionic-ml', 'psionic-close', 'psionic-medium', 'psionic-long'], function (v) {
    var setter = {};
    try {
      var ml = parseInt(v['psionic-ml'], 10) || 0,
        close = 25 + Math.floor(ml / 2) * 5,
        medium = 100 + ml * 10,
        long = 400 + ml * 40;
      if (close !== (parseInt(v['psionic-close'], 10) || 0)) {
        setter['psionic-close'] = close;
      }
      if (medium !== (parseInt(v['psionic-medium'], 10) || 0)) {
        setter['psionic-medium'] = medium;
      }
      if (long !== (parseInt(v['psionic-long'], 10) || 0)) {
        setter['psionic-long'] = long;
      }
    } catch (err) {
      TAS.error('PFPsionics.updateRanges', err);
    } finally {
      if (_.size(setter) > 0) {
        SWUtils.setWrapper(setter, silently ? PFConst.silentParams : {}, done);
      } else {
        done();
      }
    }
  });
}

/** updatePowerDC - DC da power = 10 + nivel da power + mod da habilidade-chave.
 * Campos: repeating_powers_<id>_power-level, _power-dc, _power-macro
 * @param {string} id row id
 * @param {function} callback when done
 */
export function updatePowerDC(id, callback) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  var prefix = 'repeating_powers_' + SWUtils.getRepeatingIDStr(id);
  getAttrs(
    [prefix + 'power-level', prefix + 'power-dc', prefix + 'power-name', prefix + 'power-pp-cost',
      prefix + 'power-used', prefix + 'power-augment', prefix + 'power-description', prefix + 'power-macro',
      'psionic-ability', 'INT-mod', 'WIS-mod', 'CHA-mod', 'psionic-savedc-misc', 'psionic-savedc-buff'],
    function (v) {
      var setter = {};
      try {
        var ability = v['psionic-ability'] || 'INT-mod',
          mod = parseInt(v[ability], 10) || 0,
          lvl = parseInt(v[prefix + 'power-level'], 10) || 0,
          savedcMisc = parseInt(v['psionic-savedc-misc'], 10) || 0,
          savedcBuff = parseInt(v['psionic-savedc-buff'], 10) || 0,
          dc = 10 + lvl + mod + savedcMisc + savedcBuff,
          name = v[prefix + 'power-name'] || '',
          ppCost = v[prefix + 'power-pp-cost'] || 0,
          augment = v[prefix + 'power-augment'] || '',
          description = v[prefix + 'power-description'] || '',
          // mesmo template de rolagem das magias (pf_spell)
          macro =
            '@{PC-whisper} &{template:pf_spell} ' +
            '{{name=' +
            SWUtils.escapeForRollTemplate(name || 'Power') +
            '}} {{subtitle=@{psionic-class-name}}} ' +
            '{{spellclass=Power}} {{level=' +
            lvl +
            '}} {{dc=' +
            dc +
            '}} {{description=**PP Cost:** ' +
            ppCost +
            (augment ? ' | **Augment:** ' + SWUtils.escapeForRollTemplate(augment) : '') +
            (description ? ' | ' + SWUtils.escapeForRollTemplate(description) : '') +
            '}}';
        if (dc !== (parseInt(v[prefix + 'power-dc'], 10) || 0)) {
          setter[prefix + 'power-dc'] = dc;
        }
        if (macro !== (v[prefix + 'power-macro'] || '')) {
          setter[prefix + 'power-macro'] = macro;
        }
      } catch (err) {
        TAS.error('PFPsionics.updatePowerDC', err);
      } finally {
        if (_.size(setter) > 0) {
          SWUtils.setWrapper(setter, PFConst.silentParams, done);
        } else {
          done();
        }
      }
    },
  );
}

function updateAllPowers(callback) {
  getSectionIDs('powers', function (ids) {
    if (!ids || ids.length === 0) {
      if (typeof callback === 'function') {
        callback();
      }
      return;
    }
    var doneOne = _.after(ids.length, function () {
      if (typeof callback === 'function') {
        callback();
      }
    });
    _.each(ids, function (id) {
      updatePowerDC(id, doneOne);
    });
  });
}

export var recalculate = TAS.callback(function PFPsionicsRecalculate(callback, silently, oldversion) {
  var done = _.once(function () {
    TAS.info('Leaving PFPsionics.recalculate');
    if (typeof callback === 'function') {
      callback();
    }
  });
  updatePP(function () {
    updateRanges(function () {
      updateAllPowers(done);
    }, silently);
  }, silently);
});

function registerEventHandlers() {
  on('change:psionic-pp-base change:psionic-pp-spent change:psionic-ml change:psionic-ability',
    TAS.callback(function eventUpdatePP(eventInfo) {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
        updatePP();
        updateRanges();
      }
    }));
  on('change:INT-mod change:WIS-mod change:CHA-mod', TAS.callback(function eventUpdatePPAbility(eventInfo) {
    if (eventInfo.sourceType === 'sheetworker' || eventInfo.sourceType === 'api') {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      updatePP();
      updateAllPowers();
    }
  }));
  on('change:repeating_powers:power-level change:repeating_powers:power-name change:repeating_powers:power-pp-cost change:repeating_powers:power-augment change:repeating_powers:power-description',
    TAS.callback(function eventUpdatePower(eventInfo) {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
        var id = eventInfo.sourceAttribute.split('_')[2];
        updatePowerDC(id);
      }
    }));
  on('remove:repeating_powers', TAS.callback(function eventRemovePower() {
    updatePP();
  }));
}
registerEventHandlers();
//PFConsole.log('   PFPsionics module loaded       ');
//PFLog.modulecount++;
