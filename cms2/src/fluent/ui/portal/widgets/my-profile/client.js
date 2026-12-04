api.controller = function () {
    var c = this;
    var d = c.data;

    // Greeting uses the viewer's own clock
    var h = new Date().getHours();
    c.greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

    // Role requirements, Essential first, with a precomputed level strip per card
    var rows = d.detail ? d.detail.essential.concat(d.detail.complementary) : [];
    rows.forEach(function (r) {
        var cur = r.current ? r.current.level : 0;
        var tgt = r.target ? r.target.level : 0;
        r.strip = r.levels.map(function (l) {
            var state = l.level <= cur ? 'have' : l.level <= tgt ? 'gap' : 'beyond';
            var said = [l.code];
            if (l.level === cur) said.push('your current level');
            if (l.level === tgt) said.push('required');
            if (state === 'gap') said.push('gap to close');
            return { code: l.code, state: state, you: l.level === cur, target: l.level === tgt,
                     sr: said.join(', '), tip: l.descriptor };
        });
        r.isMet = r.gap && r.gap.status === 'met';
        r.hasGap = r.gap && (r.gap.status === 'minor' || r.gap.status === 'major');
    });
    c.rows = rows;

    c.filters = [
        { key: 'all', label: 'All', count: rows.length },
        { key: 'essential', label: 'Essential', count: d.detail ? d.detail.essential.length : 0 },
        { key: 'complementary', label: 'Complementary', count: d.detail ? d.detail.complementary.length : 0 },
    ];
    c.filter = 'all';
    c.setFilter = function (k) { c.filter = k; };
    c.visibleRows = function () {
        return c.filter === 'all' ? rows : rows.filter(function (r) { return r.type === c.filter; });
    };

    // My Competencies panel: every attained level, in the Role Profile first, then beyond it
    c.attainedInRole = rows.filter(function (r) { return r.current; });
    c.attainedTotal = c.attainedInRole.length + (d.others || []).length;

    // Readiness ring (Essential met / Essential total)
    var R = 34, CIRC = 2 * Math.PI * R;
    c.ring = { r: R, circ: CIRC, offset: d.readiness.total ? CIRC * (1 - d.readiness.met / d.readiness.total) : CIRC };
};
