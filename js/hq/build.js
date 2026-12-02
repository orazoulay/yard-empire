// The Construction tab (the building site) and the Expansion tab (new yards and selling the company).
// Added to the Headquarters class in js/hq.js (see mix() in js/hq/kit.js): `this` is the Headquarters.
import { h, amount, withAmount, bar, label, needText, cap, chip, section, note, row, money } from './kit.js';
import { fmt } from '../format.js';
import { RANKS, MILESTONES, MEASURES, LOCATIONS, PRESTIGE } from '../data/company.js';
import { AREAS } from '../data/areas.js';
import { BUILDS } from '../data/builds.js';
import { icon } from '../icons.js';
import { saleLines, bankLines } from '../sim/store.js';
import { siteHoldText, siteSpareText, parkView, meterAt } from '../sim/hqview.js';

const ACTIVITY_ICON = { barbecue: 'barbecue', concert: 'concert', festival: 'star' };

export class HqBuild {
  // --- the Workers' Park (worker motivation, js/sim/company.js) ----------------------------------------------------
  /** The Workers' Park: the meter with its three states, the work left before the next, and the activities. Null until the park stands. */
  parkSection() {
    const c = this.company, v = parkView(c);
    if (!v) return null;
    const meter = h('article', { class: 'hq-card hq-park-meter ' + v.state },
      h('div', { class: 'hq-park-head' },
        h('b', { class: 'hq-park-num', text: String(v.level) }), h('span', { class: 'hq-park-label', text: 'Motivation' }),
        chip(v.stateName, v.state === 'keen' ? 'good' : v.state === 'worn' ? 'bad' : ''), chip(`Pace ${v.pace}%`)),
      // the bar is a picture to the eye; a screen reader gets the same in words
      h('div', { class: 'hq-park-zones', role: 'img', 'aria-label': `Motivation ${v.level} of 100: ${v.stateName}, pace ${v.pace}%` },
        h('i', { class: 'w' }), h('i', { class: 's' }), h('i', { class: 'k' }),
        h('span', { class: 'hq-park-mark', style: `left:${meterAt(v.level)}` })),
      h('div', { class: 'hq-park-legend', 'aria-hidden': 'true' }, h('span', { text: 'Worn out' }), h('span', { text: 'Steady' }), h('span', { text: 'Keen' })),
      h('div', { class: 'hq-sub', text: v.line }));
    // An activity that cannot be held now is a button that is off, and its line says why: the meter is full, a festival
    // holds it, or the cash is short.
    const acts = h('article', { class: 'hq-card hq-park-acts' }, ...v.activities.map(a => h('div', { class: 'hq-park-act' + (a.can ? '' : ' off') },
      icon(ACTIVITY_ICON[a.id], 'act-' + a.id),
      h('div', { class: 'hq-park-act-text' }, h('h4', { text: a.name }), h('div', { class: 'hq-sub', text: a.does }),
        a.runs && !a.can ? h('div', { class: 'hq-sub hq-park-short', text: 'Not enough cash yet' }) : null),
      this.button_(money(a.price), 'park-' + a.id, () => this.act('park', () => c.buyActivity(a.id)), { disabled: !a.can, cls: a.id === 'festival' ? 'primary' : '', exact: a.price }))));
    return section("Workers' Park", note('Work wears the workers down. From 80 they are keen and a tenth faster; under 50 they slow down, to half their pace at zero. Hold something for them here.'), meter, acts);
  }

  // --- Construction: the building site (js/data/builds.js, and "the building site" in js/sim/company.js) --------
  construction() {
    const c = this.company, list = c.buildList(), running = c.build();
    // What a build pays is said as money, not as "minutes of income": it is priced like the goals, by what the yards are
    // built to earn, and a company with research and managers earns several times that. The figure shown is the least it pays.
    const pays = b => [`${b.stages.length} stages · pays `, amount(b.minutes * 60 * c.goalRef()), ` or more, and ${fmt(b.xp)} experience`];
    const cards = list.map(({ build: b, state }, i) => h('article', { class: 'hq-card research ' + (state === 'done' ? 'done' : state === 'later' ? 'locked' : 'ready') },
      h('div', { class: 'hq-research-text' }, h('h4', { text: b.name }), h('div', { class: 'hq-sub', text: b.pitch }), h('div', { class: 'hq-sub' }, ...pays(b))),
      state === 'done' ? chip('Built', 'good', 'check')
        : state === 'running' ? chip('Being built', 'good')
          : state === 'ready' ? this.button_('Start building', 'build-' + b.id, () => this.act('build', () => c.startBuild(b.id) && b), { cls: 'primary' })
            : chip(i > 0 ? `After the ${BUILDS[i - 1].name}` : 'Not yet', '', 'lock')));
    const show = this.button_('Show me the site', 'site-show', () => this.game.showSite());
    const go = this.button_('Go to the site', 'site-go', () => this.game.goToSite());   // the player stands at the plot's entrance, and can walk into what is being built
    const park = c.site.done.includes('park') ? this.button_('Show me the park', 'park-show', () => this.game.showPark()) : null;   // once the Workers' Park stands
    if (!running) {
      const all = list.every(x => x.state === 'done');
      return [
        this.parkSection(),
        section('Building site', note(all ? 'Everything here is built. The new quarter stands, and it stays when you sell the company.'
          : 'Build something bigger than a yard. A build goes up in stages, from goods your yards make: while it runs, the goods a stage needs go to the site instead of being sold. You can walk onto the site through the opening in the east fence of the Department Store.'),
          h('div', { class: 'hq-actions wrap' }, go, show, park)),
        section('What to build', ...cards),
      ];
    }
    // The stage in hand: a bar for each good, how many reach the shops a minute, and how long the stage needs at that pace.
    const pace = c.sitePace(), at = c.site.stage;
    const goods = pace.goods.map(g => h('div', { class: 'hq-site-good' },
      h('div', { class: 'hq-need' }, h('span', { text: cap(label(g.item)) }), bar(g.have / g.need, g.have >= g.need ? 'good' : ''), h('b', { text: `${fmt(g.have)} / ${fmt(g.need)}` })),
      // "No bricks reach", "No glass reaches": a name that ends in one s names many
      h('div', { class: 'hq-sub', text: g.have >= g.need ? 'All here' : g.none && g.looking ? 'Seeing what the trucks leave: they carry on for two minutes' : g.none ? `No ${label(g.item)} ${/[^s]s$/.test(label(g.item)) ? 'reach' : 'reaches'} the shops now`
        : `${Math.round(g.perMinute)} a minute reach the shops` + (g.share === 'rush' ? ` · a rush order takes the next ${fmt(g.first)} first`
          : g.share === 'contract' ? ` · shared with a contract, one each, for the next ${fmt(2 * Math.min(g.first, g.need - g.have))}` : '') })));
    const time = pace.seconds != null ? `About ${Math.max(1, Math.ceil(pace.seconds / 60))} min at this pace`
      : pace.goods.some(g => g.none && !g.looking) ? 'No time can be given: a good this stage needs does not reach a shop. Carry it to the shop yourself, or see the Advisor for where it goes.' : '';
    const stages = running.stages.map((st, i) => h('div', { class: 'hq-stage ' + (i < at ? 'done' : i === at ? 'now' : 'later') },
      h('h4', {}, i < at ? icon('check') : null, h('span', { text: st.name })),
      i === at ? null : h('div', { class: 'hq-sub', text: i < at ? 'Finished' : st.needs.map(needText).join(' and ') })));
    const sendable = c.siteSendable();
    // A running build comes first: the trucks wait for this stage's goods, and the yards they go to stand still (Company.siteHolds).
    // trucks: the company owns a route that carries a good some stage asks for, so a stage can hold a yard of it back
    // What is left comes first (Company.siteLook): the goods of this stage that a truck of the company carries and that no truck waits for
    const spare = c.siteSpare().filter(item => c.routeDefs.some(d => c.routes[d.id] && d.item === item));
    const holds = c.siteHolds(), trucks = c.routeDefs.some(d => c.routes[d.id] && BUILDS.some(b => b.stages.some(st => st.needs.some(n => n[0] === d.item))));
    return [
      this.parkSection(),
      section(running.name, note(`Stage ${at + 1} of ${running.stages.length}: ${running.stages[at].name}`),
        ...goods, time ? row('This stage', time) : null,
        spare.length ? h('p', { class: 'hq-note hq-sale-line' }, icon('logistics'), h('span', { text: siteSpareText(spare.map(label)) })) : null,
        holds.routes.length ? h('p', { class: 'hq-note hq-sale-line warn' }, icon('clock'), h('span', { text: siteHoldText(holds.items.map(label), holds.yards.map(id => AREAS.find(a => a.id === id).name)) })) : null,
        h('div', { class: 'hq-actions wrap' },
          this.switch_('Deliveries to the site', 'site-on', c.site.on, () => { c.setSiteOn(!c.site.on); this.game.save(); this.render(); }),
          this.button_(sendable ? `Send ${fmt(sendable)} from the warehouse` : 'Send from the warehouse', 'site-send', () => this.act('send', () => c.sendToSite()), { disabled: !sendable }),
          go, show),
        note('The building rises as the goods arrive. Go to the site to watch, and to walk into it while it has no roof.'),
        // time away pays at the pace the yards earn, which is lower while a stage holds yards back (Company.routeHeld)
        note(c.site.on ? `Goods arrive while you play. A rush order is served first, and a contract that needs the same good shares it with the site; time away pays cash at the pace your yards earn${trucks ? ', which is lower while yards stand still for the site' : ''}.`
          : `Deliveries are stopped: every good is sold as usual${trucks ? ', every truck runs' : ''}, and the site keeps what it has. Goods arrive while you play.`)),
      section('Stages', ...stages),
      section('What to build', ...cards),
    ];
  }

  // --- Expansion ----------------------------------------------------------------------------
  expansion() {
    const c = this.company, econ = this.game.econ;
    const places = LOCATIONS.map(l => {
      if (l.playable) {
        const yards = AREAS.filter(a => a.location === l.id), open = yards.filter(a => econ.areaOpen(a.id)).length;
        const here = this.game.playerArea.cfg.location === l.id;
        return h('article', { class: 'hq-card place' + (here ? ' here' : '') },
          h('header', {}, h('h4', { text: l.name }),
            h('span', { class: 'hq-chip ' + (here ? 'good' : open ? '' : 'dim'), text: here ? 'You are here' : open ? `${open} of ${yards.length} yards open` : 'Not open yet' })),
          h('div', { class: 'hq-sub', text: l.pitch }),
          bar(open / yards.length),
          h('div', { class: 'hq-yards' }, ...yards.map(a => (econ.areaOpen(a.id)
            ? h('button', { class: 'hq-chip travel', 'data-key': 'go-' + a.id, 'aria-label': 'Travel to ' + a.name, onclick: () => { if (this.game.travel(a.id)) this.close(); }, text: a.name + ' ›' })
            : h('span', { class: 'hq-chip dim', text: a.name })))),
          // a location with requirements (stage 5) says, before it opens, which of them are met
          l.needs && !open ? h('ul', { class: 'hq-needs' }, ...l.needs.map(n => {
            const met = n.yard ? c.built([n.yard]) === 1 : n.rank != null && c.rank >= n.rank;
            return h('li', { class: met ? 'met' : '', text: (met ? 'Done: ' : 'Still to do: ') + n.text });
          })) : null,
          note(open ? 'Tap an open yard to travel there.' : l.opens),
          l.later ? h('div', { class: 'hq-yards' }, ...l.later.map(i => h('span', { class: 'hq-chip dim', text: i + ': coming later' }))) : null,
          l.market && open ? h('div', { class: 'hq-actions' }, this.button_('See the market', 'go-market-' + l.id, () => this.go('market'))) : null,
          // the ships take goods made in both locations of PORT, but they lie at the region's quay: the region's card leads to them
          l.id === 'region' && open ? h('div', { class: 'hq-actions' }, this.button_('See the port', 'go-port-' + l.id, () => this.go('port'))) : null);
      }
      return h('article', { class: 'hq-card place' },
        h('header', {}, h('h4', { text: l.name }), h('span', { class: 'hq-chip', text: 'Coming in a later update' })),
        h('div', { class: 'hq-sub', text: `Stage ${l.stage}. ${l.pitch}` }),
        h('div', { class: 'hq-yards' }, ...l.industries.map(i => h('span', { class: 'hq-chip dim', text: i }))),
        h('ul', { class: 'hq-needs' }, ...l.needs.map(n => h('li', { text: n })), h('li', { text: `Your rank: ${RANKS[c.rank].name}. Needed: ${RANKS[l.rank].name}.` })));
    });
    const groups = Object.keys(MEASURES).map(k => {
      const list = MILESTONES.filter(m => m.measure === k), value = c.measure(k);
      return h('div', { class: 'hq-goal-group' }, ...list.map(m => this.milestone(m, value)));
    });
    return [section('The road ahead', ...places), section('Selling the company', this.legacyCard()), section('Milestones', ...groups)];
  }
  /** Legacy stars, and the sale of the company: explained first, two presses to do it. */
  legacyCard() {
    const c = this.company, o = c.sellTerms(), stars = c.legacy.stars, pct = n => Math.round(n * PRESTIGE.starBonus * 100);
    // The credits store: a Star bonus that waits and the Family yard change what a sale does, and a sale cannot be undone.
    // What will count is said before the button; the second press sells only what the first press was shown.
    // A purchase that waits for a full piggy bank opens the new company's small bank: whether one waits is in the key.
    const family = this.game.familyState ? this.game.familyState() : 'none', bank = c.bankTerms(), lines = o.allowed ? [...saleLines(o, family, AREAS[0].name), ...bankLines(bank)] : [];
    const key = `sell:${family}:${o.stars}:${o.keeps}` + (bank.waits ? ':bank' : ''), arm = this.confirm === key;
    return h('article', { class: 'hq-card legacy' },
      h('header', {}, h('h4', {}, icon('star'), h('span', { text: `${stars} legacy star${stars === 1 ? '' : 's'}` })),
        h('span', { class: 'hq-chip ' + (stars ? 'good' : 'dim'), text: stars ? `+${pct(stars)}% on every sale` : 'None yet' })),
      h('div', { class: 'hq-sub', text: 'Once you have built far, you may sell the company and found a new one. The sale pays legacy stars, and every star raises all your prices by ' + Math.round(PRESTIGE.starBonus * 100) + '% for good. You never have to.' }),
      h('ul', { class: 'hq-needs' },
        h('li', { text: 'Stays: stars, rank, milestones, achievements, research, managers, reputation.' }),
        h('li', { text: 'Starts over: cash, yards and upgrades, truck routes, warehouse, contracts, ships and refits.' }),
        h('li', { text: `Each new company is a bigger build: every star also adds ${Math.round(PRESTIGE.costPerStar * 1000) / 10}% to the cost of its upgrades`
          + (PRESTIGE.minYardsPerSale ? `, and each sale needs ${PRESTIGE.minYardsPerSale} more yards built than the one before.` : '.') })),
      o.allowed
        ? row(`A sale now, with ${o.yards} yards fully built, pays`, `${o.stars} stars (+${pct(o.stars)}% prices, +${Math.round(o.stars * PRESTIGE.costPerStar * 100)}% costs)`)
        : note(`A sale needs ${o.min} fully built yards. You have ${o.yards}.`),
      // a sum of money a line names carries its exact figure, like every other on the screen
      ...lines.map(l => h('p', { class: 'hq-note hq-sale-line' + (l.warn ? ' warn' : '') }, icon(l.warn ? 'bell' : 'check'),
        h('span', {}, ...(l.amounts || []).reduce((parts, n) => parts.flatMap(p => (typeof p === 'string' ? withAmount(p, n) : [p])), [l.text])))),
      o.allowed ? h('div', { class: 'hq-actions' }, this.button_(arm ? (o.keeps ? 'Tap again to sell the other yards' : 'Tap again to sell everything') : 'Sell the company', 'sell',
        () => {
          if (!arm) { this.confirm = key; this.render(); return; }
          // what the card said is no longer so (a purchase began to wait for the bank since it was drawn, or the store's answer came or went): said again, and asked again
          if (!!c.bankTerms().waits !== !!bank.waits || !this.game.sellCompany(family)) { this.confirm = null; this.render(); }
        }, { cls: arm ? 'danger' : '' })) : null);
  }
}
