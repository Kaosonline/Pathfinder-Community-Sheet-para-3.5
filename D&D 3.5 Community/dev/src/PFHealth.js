'use strict';
import _ from 'underscore';
import {PFLog, PFConsole} from './PFLog';
import TAS from './TheAaronSheet.js';
import PFConst from './PFConst';
import * as PFMigrate from './PFMigrate';
import * as PFClassRaceGrid from './PFClassRaceGrid';
import * as SWUtils from './SWUtils';

/** updateCurrHP- when updating hp, check nonLethalDmg level
 *
 * @param {int} hp
 * @param {int} temphp
 * @param {int} nonLethalDmg
 * @param {string} hpAbility value of hp dropdown
 * @param {int} hpAbilityMod
 * @param {boolean} staggered
 */
function updateCurrHP (hp, temphp, nonLethalDmg, hpAbility, hpAbilityMod, staggered) {
	if (hpAbility !== "0") {
		if (nonLethalDmg >= (hp + temphp)) {
			SWUtils.setWrapper({
				"condition-Staggered": "1"
			},PFConst.silentParams);
		} else if (staggered ) {
			SWUtils.setWrapper({
				"condition-Staggered": "0"
			},PFConst.silentParams);
		}
	}
}
/* updateCurrHPLookup - looks up data and calls updateCurrHP */
export function updateCurrHPLookup () {
	getAttrs(["HP", "HP-temp", "non-lethal-damage", "HP-ability", "HP-ability-mod", "condition-Staggered"], function (v) {
		//TAS.debug("PFHealth.updateCurrHPLookup",v);
		updateCurrHP(
			parseInt(v["HP"], 10) || 0,
			parseInt(v["HP-temp"], 10) || 0,
			parseInt(v["non-lethal-damage"], 10) || 0,
			v["HP-ability"],
			parseInt(v["HP-ability-mod"], 10) || 0,
			parseInt( v["condition-Staggered"], 10) || 0
		);
		//tokenbar link does not work properly with eventInfo(previousValue and newValue)
		//this block of redundant code triggers sheetworker to detect HP changes from tokenbar
		if (v.HP) {
			SWUtils.setWrapper({
				'HP': parseInt(v["HP"], 10) || 0
			});
		}
	});
}
/** updateMaxHPLookup
 * sets max HP
 * @param {function} callback when done
 * @param {boolean} silently if T then call SWUtils.setWrapper with {silent:True}
 * @param {boolean} forceReset recalculates max HP and sets HP to it.
 * @param {object} eventInfo unused
 */
export function updateMaxHPLookup (callback, silently,eventInfo,forceReset) {
	var done = _.once(function () {
		//TAS.debug("leaving updateMaxHPLookup");
		if (typeof callback === "function") {
			callback();
		}
	});
	getAttrs(["HP", "HP_max", "HP-ability", "HP-ability-mod", "level", "total-hp",
		"condition-Drained", "HP-formula-mod", "HP-temp",
		"non-lethal-damage", "non-lethal-damage_max","condition-Staggered", "hp_ability_bonus",
		"increase_hp"],
		function (v) {
		var abilityMod = 0,	abilityBonus =  0, currHPMax = 0, currHP =  0, tempHP =  0, newHP = 0,
			increaseHPWhenMaxHPIncreases=0,
			nonLethal = 0, newHPMax = 0, setter={};
		try {
			increaseHPWhenMaxHPIncreases = parseInt(v.increase_hp,10)||0;
			abilityMod = parseInt(v["HP-ability-mod"], 10) || 0;
			abilityBonus = (abilityMod * (parseInt(v["level"], 10) || 0));
			currHPMax = parseInt(v["HP_max"], 10) || 0;
			currHP = parseInt(v["HP"], 10) || 0;
			tempHP = parseInt(v["HP-temp"], 10) || 0;
			newHP = currHP;
			nonLethal = parseInt(v["non-lethal-damage"], 10) || 0;
			//TAS.debug("at updateMaxHPLookup",v);
			newHPMax = (abilityBonus + (parseInt(v["total-hp"], 10) || 0) +
				(parseInt(v["HP-formula-mod"], 10) || 0) +
				(5 * (parseInt(v["condition-Drained"], 10) || 0)));
			if (forceReset ){
				newHP = newHPMax;
				if (nonLethal !== 0){
					setter["non-lethal-damage"] = 0;
					setter["condition-Staggered"] = 0;
				}
			} else {
				newHP = currHP + newHPMax - currHPMax;
			}
			if (abilityBonus !== parseInt(v.hp_ability_bonus,10)){
				setter["hp_ability_bonus"] = abilityBonus;
			}
			if (increaseHPWhenMaxHPIncreases && newHP !== currHP){
				setter.HP = newHP;
			} else if (!increaseHPWhenMaxHPIncreases) {
				newHP = currHP;
			}
			if (currHPMax !== newHPMax) {
				setter.HP_max = newHPMax;
			}
			if (newHPMax !== parseInt(v["non-lethal-damage_max"],10)) {
				setter["non-lethal-damage_max"] = newHPMax;
			}
		} catch (err) {
			TAS.error("PFHealth.updateMaxHPLookup", err);
		} finally {
			if (_.size(setter)>0){
				SWUtils.setWrapper(setter, PFConst.silentParams, function(){
					if (increaseHPWhenMaxHPIncreases && !(forceReset || currHPMax === newHPMax)){
						updateCurrHP(newHP , tempHP, nonLethal, v["HP-ability"], abilityMod, v["condition-Staggered"]);
					}
					done();
				});
			} else {
				done();
			}
		}
	});
}
/* updateTempMaxHP
 * sets temp hp
 */
export function updateTempMaxHP (callback, silently, forceReset, eventInfo) {
	var done = _.once(function () {
		if (typeof callback === "function") {
			callback();
		}
	});
	getAttrs(["HP-temp", "HP-temp_max", "HP-temp-misc", "buff_HP-temp-total"], function (v) {
		var newHPTempMax,
		currHPTemp,
		newHPTemp,
		deltaBuffHP = 0,
		deltaMiscHP = 0,
		params = {};
		try {
			//TAS.debug("at updateTempMaxHP",v);
				if (eventInfo && eventInfo.sourceAttribute === "buff_hp-temp-total"){
					if ((parseInt(eventInfo.previousValue,10)||0) !== (parseInt(eventInfo.newValue,10)||0)){
						deltaBuffHP=(parseInt(eventInfo.newValue,10)||0) - (parseInt(eventInfo.previousValue,10)||0);
					}
				} else if (eventInfo && eventInfo.sourceAttribute === "hp-temp-misc") {
					if ((parseInt(eventInfo.previousValue,10)||0) !== (parseInt(eventInfo.newValue,10)||0)){
						deltaMiscHP=(parseInt(eventInfo.newValue,10)||0) - (parseInt(eventInfo.previousValue,10)||0);
					}
				}
			newHPTempMax = (parseInt(v["HP-temp-misc"], 10) || 0) + (parseInt(v["buff_HP-temp-total"], 10) || 0);
			currHPTemp = parseInt(v["HP-temp"], 10) || 0;
			// newHPTemp = forceReset ? newHPTempMax : (currHPTemp + newHPTempMax - currHPTemp); //wrong: is always set to newHPTempMax if falsey
			newHPTemp = forceReset ? newHPTempMax : (currHPTemp + deltaBuffHP + deltaMiscHP);
			newHPTempMax = Math.max(newHPTempMax, 0);
			newHPTemp = Math.max(newHPTemp, 0);
			newHPTemp = Math.min(newHPTemp, newHPTempMax);

			if (forceReset || newHPTemp !== currHPTemp) {
				if (silently) {
					params = PFConst.silentParams;
				}
				SWUtils.setWrapper({
					"HP-temp": newHPTemp,
					"HP-temp_max": newHPTempMax
				}, params, function () {
					updateCurrHPLookup(); //check for change due to non lethal
					done();
				});
			} else {
				done();
			}
		} catch (err) {
			TAS.error("updateTempMaxHP", err);
			done();
		}
	});
}
export function setToPFS (callback,eventInfo){
	var done = _.once(function(){
		if (typeof callback === "function"){
			callback();
		}
	});
	SWUtils.setWrapper({'use_prestige_fame':1, 'auto_calc_hp':1, 'autohp_percent':1,'maxhp_lvl1':1},
		PFConst.silentParams,
		function (){
			if (eventInfo){
				PFClassRaceGrid.setHitPoints(done,false,eventInfo);
			}
	});
}
export function ensureNPCHPZero(callback){
	getAttrs(['npc-hd','npc-hd-num','NPC-HP','is_npc'],function(v){
		var npcHD = parseInt(v['npc-hd'],10)||0,
		npcLevels = parseInt(v['npc-hd-num'],10)||0,
		npcHP = parseInt(v['NPC-HP'],10)||0,
		isNPC = parseInt(v.is_npc,10)||0;
		if (!isNPC){
			if (!npcHD && !npcLevels && npcHP){
				SWUtils.setWrapper({'npc-hd-num':'','NPC-HP':0});
			}
		} else {
			SWUtils.setWrapper({
			'npc-hd-num2':0,
			'npc-hd2':0,
			'HP-misc':'',
			'HP-misc-mod':0
			});
		}
	});
}
export function migrate (callback, oldversion){
	var done = _.once(function(){
		//TAS.debug("leaving PFHealth.migrate 2");
		if (typeof callback === "function"){
			callback();
		}
	});
	PFMigrate.migrateHPMisc(done);
	if (oldversion < 1.18){
		ensureNPCHPZero();
	}
}
export var recalculate = TAS.callback(function PFHealthRecalculate(callback, silently, oldversion) {
	var done = _.once(function () {
		TAS.info("leaving PFHealth.recalculate");
		if (typeof callback === "function") {
			callback();
		}
	}),
	callUpdateMaxHPLookup = _.once(function () {
		updateMaxHPLookup(done, silently);
	}),
	callUpdateTempHP = _.once(function () {
		updateTempMaxHP(callUpdateMaxHPLookup);
	});
	//TAS.debug("at PFHealth.recalculate");
	migrate(callUpdateTempHP,oldversion);
});
function registerEventHandlers () {
	on("change:set_pfs",TAS.callback(function eventsetPFSFlag(eventInfo){
		TAS.debug("caught " + eventInfo.sourceAttribute + " event: " + eventInfo.sourceType);
		if(eventInfo.sourceType === "player" || eventInfo.sourceType === "api") {
			getAttrs(["set_pfs"],function(v){
				if (parseInt(v.set_pfs,10)){
					setToPFS(null,eventInfo);
				}
			});
		}
	}));
	//HP~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
	on("change:hp-ability-mod change:level change:total-hp change:hp-formula-mod ", TAS.callback(function eventUpdateHPPlayerMisc(eventInfo) {
		TAS.debug("caught " + eventInfo.sourceAttribute + " event: " + eventInfo.sourceType);
		if (eventInfo.sourceType === "sheetworker" || eventInfo.sourceType === "api" ) {
			updateMaxHPLookup();
		}
	}));
	on("change:hp-temp-misc", TAS.callback(function eventUpdateTempHP(eventInfo) {
		TAS.debug("caught " + eventInfo.sourceAttribute + " event: " + eventInfo.sourceType);
		if (eventInfo.sourceType === "player" || eventInfo.sourceType === "api") {
			updateTempMaxHP(null,null,false,eventInfo);
		}
	}));
	on("change:hp_reset", TAS.callback(function eventResetHP(eventInfo) {
		TAS.debug("caught " + eventInfo.sourceAttribute + " event: " + eventInfo.sourceType);
		if (eventInfo.sourceType === "player" || eventInfo.sourceType === "api") {
			updateMaxHPLookup(null,null,eventInfo,true);
			updateTempMaxHP(null,null,true,eventInfo);
			SWUtils.setWrapper({
				"HP_reset": "0"
			}, PFConst.silentParams);
		}
	}));
	on("change:HP change:non-lethal-damage", TAS.callback(function eventUpdateHPCurr(eventInfo) {
		if (eventInfo.sourceType === "player" || eventInfo.sourceType === "api") {
			TAS.debug("caught " + eventInfo.sourceAttribute + " event: " + eventInfo.sourceType);
			updateCurrHPLookup(eventInfo);
		}
	}));
}
registerEventHandlers();
//PFConsole.log('   PFHealth module loaded         ');
//PFLog.modulecount++;