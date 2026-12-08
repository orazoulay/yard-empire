// The Spaceport tab: the missions of the Space Industry, and the one being built (js/sim/spaceport.js, js/data/missions.js).
// Added to the Headquarters class in js/hq.js (see mix() in js/hq/kit.js): `this` is the Headquarters. Built as construction() in js/hq/build.js.
import { h, bar, label, needText, cap, chip, section, note, row } from './kit.js';
import { fmt } from '../format.js';
import { MISSIONS } from '../data/missions.js';
import { SITE } from '../data/builds.js';
import { icon } from '../icons.js';
import { spaceShiftText } from '../sim/hqview.js';

export class HqSpaceport {
  spaceport() {
    const c = this.company, list = c.missionList(), running = c.mission();
    // A launch pays the larger of its minutes of reference income and half of what its parts were worth; the parts are paid as they reach the pad.
    const pays = m => `${m.stages.length} stages. The launch pays at least ${m.minutes} minutes of income and ${fmt(m.xp)} experience; parts from the shops and the warehouse are paid their price as they reach the pad; a second shift's are not.`;
    const cards = list.map(({ mission: m, state }, i) => h('article', { class: 'hq-card research ' + (state === 'done' ? 'done' : state === 'later' ? 'locked' : 'ready') },
      h('div', { class: 'hq-research-text' }, h('h4', { text: m.name }),
        h('div', { class: 'hq-sub', text: state === 'done' ? m.done : m.pitch }),
        state === 'done' ? null : h('div', { class: 'hq-sub', text: pays(m) })),
      state === 'done' ? chip('Launched', 'good', 'check')
        : state === 'running' ? chip('Being built', 'good')
          : state === 'ready' ? this.button_('Start: ' + m.name, 'mission-' + m.id, () => this.act('mission', () => c.startMission(m.id) && m), { cls: 'primary' })
            : chip(i > 0 ? `After the ${MISSIONS[i - 1].name}` : 'Not yet', '', 'lock')));
    // The Headquarters closes, the player stands at the pad's spot in the Payload Hall and the camera shows the pad
    // (js/game/spaceport.js, showPad), as "Go to the site" does for the site; a game without showPad travels to the hall.
    const go = this.button_('Go to the spaceport', 'pad-go', () => { if (typeof this.game.showPad === 'function') this.game.showPad(true); else if (this.game.travel('payloadhall')) this.close(); });
    const launches = c.legacy.launches > 0 ? note(`${fmt(c.legacy.launches)} mission${c.legacy.launches === 1 ? '' : 's'} launched in all your companies`) : null;
    if (!running) {
      const all = list.every(x => x.state === 'done');
      return [
        section('Spaceport', note(all ? 'Every mission has flown.'
          : 'Launch a rocket. A mission is built in stages from the four rocket parts your Space Industry makes: while it runs, the parts a stage needs go to the pad, and each is paid its price as it arrives.'),
          h('div', { class: 'hq-actions wrap' }, go), launches),
        section('Missions', ...cards),
      ];
    }
    // The stage in hand: a bar for each part, how many reach the pad a minute (from the shops, and from a second shift), and how long the stage needs.
    const pace = c.spacePace(), at = c.space.stage;
    const parts = pace.goods.map(g => h('div', { class: 'hq-site-good' },
      h('div', { class: 'hq-need' }, h('span', { text: cap(label(g.item)) }), bar(g.have / g.need, g.have >= g.need ? 'good' : ''), h('b', { text: `${fmt(g.have)} / ${fmt(g.need)}` })),
      h('div', { class: 'hq-sub', text: g.have >= g.need ? 'All here' : g.none ? `No ${label(g.item)} ${/[^s]s$/.test(label(g.item)) ? 'reach' : 'reaches'} ${c.space.on ? 'the pad' : 'the shops'} now`
        : g.shift >= 0.5 ? `${Math.round(g.perMinute)} a minute reach the pad, ${Math.round(g.shift)} of them from a second shift` : `${Math.round(g.perMinute)} a minute reach the shops` })));
    const time = pace.seconds != null ? `About ${Math.max(1, Math.ceil(pace.seconds / 60))} min at this pace` : '';
    const noTime = pace.seconds == null && pace.goods.some(g => g.none) ? 'No time can be given: a part this stage needs does not reach a shop. Carry it to the shop yourself, or see the Advisor for where it goes.' : '';
    const stages = running.stages.map((st, i) => h('div', { class: 'hq-stage ' + (i < at ? 'done' : i === at ? 'now' : 'later') },
      h('h4', {}, i < at ? icon('check') : null, h('span', { text: st.name })),
      i === at ? null : h('div', { class: 'hq-sub', text: i < at ? 'Finished' : st.needs.map(needText).join(' and ') })));
    const sendable = c.spaceSendable();
    const shift = c.space.on ? pace.goods.filter(g => g.have < g.need && c.routeDefs.some(d => c.routes[d.id] && d.item === g.item)).map(g => label(g.item)) : [];
    return [
      section(running.name, note(`Stage ${at + 1} of ${running.stages.length}: ${running.stages[at].name}`),
        ...parts, time ? row('This stage', time) : null, noTime ? note(noTime) : null,
        shift.length ? h('p', { class: 'hq-note hq-sale-line' }, icon('logistics'), h('span', { text: spaceShiftText(shift, SITE.shift) })) : null,
        h('div', { class: 'hq-actions wrap' },
          this.switch_('Deliveries to the spaceport', 'pad-on', c.space.on, () => { c.setSpaceOn(!c.space.on); this.game.save(); this.render(); }),
          this.button_(sendable ? `Send ${fmt(sendable)} from the warehouse` : 'Send from the warehouse', 'pad-send', () => this.act('padsend', () => c.sendToSpace()), { disabled: !sendable }),
          go),
        note('The rocket rises on the pad as the parts arrive.'),
        note(c.space.on ? 'Parts arrive while you play. Parts from the shops and the warehouse are paid their price as they reach the pad; a second shift\'s are not. Time away brings them at a slower pace.'
          : 'Deliveries are stopped: every part is sold as usual, and the pad keeps what it has.'),
        launches),
      section('Stages', ...stages),
      section('Missions', ...cards),
    ];
  }
}
