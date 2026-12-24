'use strict';
import _ from 'underscore';
import {PFLog, PFConsole} from './PFLog';
import TAS from './TheAaronSheet.js';
import * as SWUtils from './SWUtils';
import PFConst from './PFConst';
import * as PFUtils from './PFUtils';

/** updatePP - Power Points da aba Psionic.
 * total = base + bonus ; bonus = max(0, floor(mod da habilidade-chave * ML / 2))
 * gastos = misc manual + soma das powers (usados x custo base + aug PP gasto)
 * aug PP gasto (power-aug-pp-spent) = soma manual de todos os augments pagos
 * na linha (cada manifestacao pode ter um augment diferente); o campo Aug
 * (power-augment-cost) e so referencia para o PP Cost da macro. Linhas antigas
 * sem o campo sao migradas uma vez com o total legado (usados x augment).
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
  getSectionIDs('powers', function (ids) {
    var fields = ['psionic-pp-base', 'psionic-pp-bonus', 'psionic-pp-total', 'psionic-pp-spent',
      'psionic-pp-misc', 'psionic-pp-remaining', 'psionic-ml', 'psionic-ability',
      'STR-mod', 'DEX-mod', 'CON-mod', 'INT-mod', 'WIS-mod', 'CHA-mod'];
    _.each(ids, function (id) {
      var prefix = 'repeating_powers_' + SWUtils.getRepeatingIDStr(id);
      fields.push(prefix + 'power-used', prefix + 'power-pp-cost', prefix + 'power-augment-cost', prefix + 'power-aug-pp-spent');
    });
    getAttrs(fields, function (v) {
      var setter = {};
      try {
        var ability = v['psionic-ability'] || 'INT-mod',
          mod = parseInt(v[ability], 10) || 0,
          ml = parseInt(v['psionic-ml'], 10) || 0,
          base = parseInt(v['psionic-pp-base'], 10) || 0,
          misc = parseInt(v['psionic-pp-misc'], 10) || 0,
          spent = misc,
          bonus = Math.max(0, Math.floor((mod * ml) / 2)),
          total = base + bonus,
          remaining = 0;
        _.each(ids, function (id) {
          var prefix = 'repeating_powers_' + SWUtils.getRepeatingIDStr(id),
            used = parseInt(v[prefix + 'power-used'], 10) || 0,
            cost = parseInt(v[prefix + 'power-pp-cost'], 10) || 0,
            aug = parseInt(v[prefix + 'power-augment-cost'], 10) || 0,
            augSpentRaw = v[prefix + 'power-aug-pp-spent'],
            augSpent = parseInt(augSpentRaw, 10) || 0;
          if (augSpentRaw === undefined) {
            augSpent = used * aug;
            if (augSpent !== 0) {
              setter[prefix + 'power-aug-pp-spent'] = augSpent;
            }
          }
          spent += used * cost + augSpent;
        });
        remaining = total - spent;
        if (bonus !== (parseInt(v['psionic-pp-bonus'], 10) || 0)) {
          setter['psionic-pp-bonus'] = bonus;
        }
        if (total !== (parseInt(v['psionic-pp-total'], 10) || 0)) {
          setter['psionic-pp-total'] = total;
        }
        if (spent !== (parseInt(v['psionic-pp-spent'], 10) || 0)) {
          setter['psionic-pp-spent'] = spent;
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
    });
  });
}

/** clampPowerLevel - powers 3.5 vao de 1 a 9; legado 0/vazio vira 1. */
function clampPowerLevel(value) {
  var lvl = parseInt(value, 10) || 1;
  return Math.min(9, Math.max(1, lvl));
}

/** powerPointCost - custo base em PP pela tabela do SRD 3.5: 2*nivel - 1.
 * 1->1, 2->3, 3->5, ..., 9->17.
 * @param {number} level nivel da power (1-9)
 * @return {number} custo base em PP
 */
function powerPointCost(level) {
  return 2 * clampPowerLevel(level) - 1;
}

/** powerSaveDC - DC de uma power: 10 + nivel + mod da habilidade + ajustes.
 * Unico lugar com a formula; usado pela linha da power e pelo resumo por nivel.
 * @param {number} level nivel da power (1-9)
 * @param {number} mod modificador da habilidade-chave
 * @param {number} misc ajuste manual da DC
 * @param {number} buff buff da DC
 * @param {number} dcMod ajuste de DC da propria power
 * @return {number} DC
 */
function powerSaveDC(level, mod, misc, buff, dcMod) {
  return 10 + level + mod + misc + buff + (parseInt(dcMod, 10) || 0);
}

/** powerRangeDistance - distancia do range escolhido para um ML efetivo.
 * Reusa PFUtils.calculateSpellRanges (respeita use_metrics); tipos nao-distancia -> 0.
 * @param {string} pick tipo escolhido (close/medium/long/...)
 * @param {number} ml nivel de manifestador efetivo
 * @param {number} metrics use_metrics
 * @return {number} distancia (0 se nao for close/medium/long)
 */
function powerRangeDistance(pick, ml, metrics) {
  if (pick !== 'close' && pick !== 'medium' && pick !== 'long') {
    return 0;
  }
  var ranges = PFUtils.calculateSpellRanges(ml, metrics);
  return pick === 'close' ? ranges.close : pick === 'medium' ? ranges.medium : ranges.long;
}

/** updatePowerPen - penetracao de poder com fallback para vazio/NaN.
 * O Power Level Check usa psionic-sp-total (sempre numerico), nunca o campo cru.
 * @param {function} callback when done
 */
export function updatePowerPen(callback) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  getAttrs(['psionic-sp-misc', 'psionic-sp-total'], function (v) {
    var setter = {};
    try {
      var pen = parseInt(v['psionic-sp-misc'], 10) || 0;
      if (pen !== (parseInt(v['psionic-sp-total'], 10) || 0)) {
        setter['psionic-sp-total'] = pen;
      }
    } catch (err) {
      TAS.error('PFPsionics.updatePowerPen', err);
    } finally {
      if (_.size(setter) > 0) {
        SWUtils.setWrapper(setter, PFConst.silentParams, done);
      } else {
        done();
      }
    }
  });
}

/** updatePowersSummary - conta powers conhecidas por nivel (1-9).
 * @param {function} callback when done
 */
export function updatePowersSummary(callback) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  getSectionIDs('powers', function (ids) {
    var fields = _.map(ids, function (id) {
      return 'repeating_powers_' + SWUtils.getRepeatingIDStr(id) + 'power-level';
    });
    fields = fields.concat(_.map(_.range(1, 10), function (n) { return 'psionic-powers-known-' + n; }));
    fields = fields.concat(_.map(_.range(1, 10), function (n) { return 'psionic-power-dc-' + n; }));
    fields = fields.concat(['psionic-ability', 'INT-mod', 'WIS-mod', 'CHA-mod', 'psionic-savedc-misc', 'psionic-savedc-buff']);
    getAttrs(fields, function (v) {
      var counts = _.range(1, 10).map(function () { return 0; }),
        ability = v['psionic-ability'] || 'INT-mod',
        mod = parseInt(v[ability], 10) || 0,
        savedcMisc = parseInt(v['psionic-savedc-misc'], 10) || 0,
        savedcBuff = parseInt(v['psionic-savedc-buff'], 10) || 0,
        setter = {};
      _.each(ids, function (id) {
        var lvl = clampPowerLevel(v['repeating_powers_' + SWUtils.getRepeatingIDStr(id) + 'power-level']);
        counts[lvl - 1] += 1;
      });
      _.each(_.range(1, 10), function (n) {
        var dc = powerSaveDC(n, mod, savedcMisc, savedcBuff);
        if (counts[n - 1] !== (parseInt(v['psionic-powers-known-' + n], 10) || 0)) {
          setter['psionic-powers-known-' + n] = counts[n - 1];
        }
        if (dc !== (parseInt(v['psionic-power-dc-' + n], 10) || 0)) {
          setter['psionic-power-dc-' + n] = dc;
        }
      });
      if (_.size(setter) > 0) {
        SWUtils.setWrapper(setter, PFConst.silentParams, done);
      } else {
        done();
      }
    });
  });
}

/** updatePsiLikeMacro - monta a macro de uma psi-like ability.
 * @param {string} id row id
 * @param {function} callback when done
 */
export function updatePsiLikeMacro(id, callback) {
  var done = _.once(function () {
    if (typeof callback === 'function') {
      callback();
    }
  });
  var prefix = 'repeating_psi-like_' + SWUtils.getRepeatingIDStr(id);
  getAttrs([prefix + 'psilike-name', prefix + 'psilike-uses', prefix + 'psilike-max',
    prefix + 'psilike-notes', prefix + 'psilike-macro'], function (v) {
    var name = SWUtils.escapeForRollTemplate(v[prefix + 'psilike-name'] || ''),
      uses = v[prefix + 'psilike-uses'] || 0,
      max = v[prefix + 'psilike-max'] || 0,
      notes = SWUtils.escapeForRollTemplate(v[prefix + 'psilike-notes'] || ''),
      macro = '@{PC-whisper} &{template:pf_generic} ' +
        '{{name=' + (name || 'Psi-like') + '}} ' +
        '{{Uses=' + uses + '/' + max + '}} ' +
        (notes ? '{{notes=' + notes + '}}' : ''),
      setter = {};
    if (macro !== (v[prefix + 'psilike-macro'] || '')) {
      setter[prefix + 'psilike-macro'] = macro;
      SWUtils.setWrapper(setter, PFConst.silentParams, done);
    } else {
      done();
    }
  });
}

function updateAllPsiLike(callback) {
  getSectionIDs('psi-like', function (ids) {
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
      updatePsiLikeMacro(id, doneOne);
    });
  });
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
  getAttrs(['psionic-ml', 'psionic-ml-display', 'psionic-close', 'psionic-medium', 'psionic-long', 'use_metrics'], function (v) {
    var setter = {};
    try {
      var ml = parseInt(v['psionic-ml'], 10) || 0,
        ranges = PFUtils.calculateSpellRanges(ml, parseInt(v['use_metrics'], 10) || 0),
        close = ranges.close,
        medium = ranges.medium,
        long = ranges.long;
      if (close !== (parseInt(v['psionic-close'], 10) || 0)) {
        setter['psionic-close'] = close;
      }
      if (medium !== (parseInt(v['psionic-medium'], 10) || 0)) {
        setter['psionic-medium'] = medium;
      }
      if (long !== (parseInt(v['psionic-long'], 10) || 0)) {
        setter['psionic-long'] = long;
      }
      if (ml !== (parseInt(v['psionic-ml-display'], 10) || 0)) {
        setter['psionic-ml-display'] = ml;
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
    [prefix + 'power-level', prefix + 'power-level-r', prefix + 'power-dc', prefix + 'power-name', prefix + 'power-pp-cost',
      prefix + 'power-augment-cost',
      prefix + 'power-used', prefix + 'power-augment', prefix + 'power-description', prefix + 'power-macro',
      prefix + 'power-discipline', prefix + 'power-pr', prefix + 'power-save', prefix + 'power-range-pick',
      prefix + 'power-range', prefix + 'power-range-numeric', prefix + 'power-targets', prefix + 'power-duration',
      prefix + 'power-cast-time', prefix + 'power-display',
      prefix + 'power-ml-mod', prefix + 'power-dc-mod', prefix + 'power-pen-mod',
      prefix + 'power-attack-macro', prefix + 'power-damage-macro', prefix + 'power-damage-type',
      'psionic-ability', 'INT-mod', 'WIS-mod', 'CHA-mod', 'psionic-savedc-misc', 'psionic-savedc-buff',
      'psionic-ml', 'use_metrics'],
    function (v) {
      var setter = {};
      try {
        var ability = v['psionic-ability'] || 'INT-mod',
          mod = parseInt(v[ability], 10) || 0,
          lvl = clampPowerLevel(v[prefix + 'power-level']),
          savedcMisc = parseInt(v['psionic-savedc-misc'], 10) || 0,
          savedcBuff = parseInt(v['psionic-savedc-buff'], 10) || 0,
          dcMod = parseInt(v[prefix + 'power-dc-mod'], 10) || 0,
          mlMod = parseInt(v[prefix + 'power-ml-mod'], 10) || 0,
          penMod = parseInt(v[prefix + 'power-pen-mod'], 10) || 0,
          dc = powerSaveDC(lvl, mod, savedcMisc, savedcBuff, dcMod),
          name = v[prefix + 'power-name'] || '',
          ppCost = powerPointCost(lvl),
          augCost = parseInt(v[prefix + 'power-augment-cost'], 10) || 0,
          totalCost = ppCost + augCost,
          description = v[prefix + 'power-description'] || '',
          esc = SWUtils.escapeForRollTemplate,
          discipline = v[prefix + 'power-discipline'] || '',
          pr = v[prefix + 'power-pr'] || '',
          save = v[prefix + 'power-save'] || '',
          rangePick = v[prefix + 'power-range-pick'] || '',
          rangeText = v[prefix + 'power-range'] || '',
          rangeNumeric = powerRangeDistance(rangePick, (parseInt(v['psionic-ml'], 10) || 0) + mlMod,
            parseInt(v['use_metrics'], 10) || 0),
          rangeValue = rangeText || (rangeNumeric ? String(rangeNumeric) : (rangePick ? '0' : '')),
          targets = v[prefix + 'power-targets'] || '',
          duration = v[prefix + 'power-duration'] || '',
          castTime = v[prefix + 'power-cast-time'] || '',
          attack = v[prefix + 'power-attack-macro'] || '',
          damage = v[prefix + 'power-damage-macro'] || '',
          damageType = v[prefix + 'power-damage-type'] || '',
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
            '}} ' +
            (discipline ? '{{school=' + esc(discipline) + '}} ' : '') +
            (pr ? '{{sr=' + esc(pr) + '}} ' : '') +
            (save ? '{{saving_throw=' + esc(save) + '}} ' : '') +
            (rangeValue
              ? '{{range=' + esc(rangeValue) + '}} ' +
                (rangePick === 'personal' ? '{{personal=true}} ' : '') +
                (rangePick === 'touch' ? '{{touch=true}} ' : '') +
                (rangePick === 'close' ? '{{close=true}} ' : '') +
                (rangePick === 'medium' ? '{{medium=true}} ' : '') +
                (rangePick === 'long' ? '{{long=true}} ' : '') +
                (rangePick === 'see-text' ? '{{see_text=true}} ' : '')
              : '') +
            (targets ? '{{targets=' + esc(targets) + '}} ' : '') +
            (duration ? '{{duration=' + esc(duration) + '}} ' : '') +
            (castTime ? '{{casting_time=' + esc(castTime) + '}} ' : '') +
            (attack ? '{{attack=' + esc(attack) + '}} ' : '') +
            (damage ? '{{damage=' + esc(damage) + '}} ' : '') +
            (damageType ? '{{type=' + esc(damageType) + '}} ' : '') +
            '{{description=**PP Cost:** ' +
            totalCost +
            ' (' +
            ppCost +
            (augCost ? ' + ' + augCost + ' Aug' : '') +
            ')' +
            (description ? ' | ' + SWUtils.escapeForRollTemplate(description) : '') +
            '}}';
        if (dc !== (parseInt(v[prefix + 'power-dc'], 10) || 0)) {
          setter[prefix + 'power-dc'] = dc;
        }
        if (rangeNumeric !== (parseInt(v[prefix + 'power-range-numeric'], 10) || 0)) {
          setter[prefix + 'power-range-numeric'] = rangeNumeric;
        }
        if (String(lvl) !== (v[prefix + 'power-level-r'] || '')) {
          setter[prefix + 'power-level-r'] = String(lvl);
        }
        var ppCost = powerPointCost(lvl);
        if (ppCost !== (parseInt(v[prefix + 'power-pp-cost'], 10) || 0)) {
          setter[prefix + 'power-pp-cost'] = ppCost;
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
      updatePowerPen(function () {
        updatePowersSummary(function () {
          updateAllPowers(function () {
            updateAllPsiLike(done);
          });
        });
      });
    }, silently);
  }, silently);
});

function registerEventHandlers() {
  on('change:psionic-pp-base change:psionic-pp-misc change:psionic-ml change:psionic-ability',
    TAS.callback(function eventUpdatePP(eventInfo) {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
        updatePP();
        if (/psionic-ml|psionic-ability/.test(eventInfo.sourceAttribute)) {
          updateRanges(function () {
            updateAllPowers();
            updatePowersSummary();
          });
        } else {
          updateRanges();
        }
      }
    }));
  on('change:INT-mod change:WIS-mod change:CHA-mod', TAS.callback(function eventUpdatePPAbility(eventInfo) {
    if (eventInfo.sourceType === 'sheetworker' || eventInfo.sourceType === 'api') {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      updatePP();
      updateAllPowers();
      updatePowersSummary();
    }
  }));
  on('change:psionic-sp-misc', TAS.callback(function eventUpdatePowerPen(eventInfo) {
    if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      updatePowerPen();
    }
  }));
  on('change:psionic-savedc-misc change:psionic-savedc-buff', TAS.callback(function eventUpdatePowerDCAdjust(eventInfo) {
    if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
      updateAllPowers();
      updatePowersSummary();
    }
  }));
  on('change:use_metrics', TAS.callback(function eventMetrics(eventInfo) {
    if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
      updateRanges(updateAllPowers);
    }
  }));
  on('change:repeating_powers:power-level change:repeating_powers:power-name change:repeating_powers:power-pp-cost change:repeating_powers:power-augment-cost change:repeating_powers:power-used change:repeating_powers:power-aug-pp-spent change:repeating_powers:power-augment change:repeating_powers:power-description change:repeating_powers:power-discipline change:repeating_powers:power-pr change:repeating_powers:power-save change:repeating_powers:power-range-pick change:repeating_powers:power-range change:repeating_powers:power-targets change:repeating_powers:power-duration change:repeating_powers:power-cast-time change:repeating_powers:power-display change:repeating_powers:power-ml-mod change:repeating_powers:power-dc-mod change:repeating_powers:power-pen-mod change:repeating_powers:power-attack-macro change:repeating_powers:power-damage-macro change:repeating_powers:power-damage-type',
    TAS.callback(function eventUpdatePower(eventInfo) {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
        var id = eventInfo.sourceAttribute.split('_')[2];
        updatePowerDC(id);
        updatePP();
        updatePowersSummary();
      }
    }));
  on('remove:repeating_powers', TAS.callback(function eventRemovePower() {
    updatePP();
    updatePowersSummary();
  }));
  on('change:repeating_psi-like:psilike-name change:repeating_psi-like:psilike-uses change:repeating_psi-like:psilike-max change:repeating_psi-like:psilike-notes',
    TAS.callback(function eventUpdatePsiLike(eventInfo) {
      TAS.debug('caught ' + eventInfo.sourceAttribute + ' event: ' + eventInfo.sourceType);
      if (eventInfo.sourceType === 'player' || eventInfo.sourceType === 'api') {
        var id = eventInfo.sourceAttribute.split('_')[2];
        updatePsiLikeMacro(id);
      }
    }));
}
registerEventHandlers();
//PFConsole.log('   PFPsionics module loaded       ');
//PFLog.modulecount++;
