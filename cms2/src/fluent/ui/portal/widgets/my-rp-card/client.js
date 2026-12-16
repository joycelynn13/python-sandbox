api.controller = function ($element, $scope, $timeout) {
    var c = this;
    c.expanded = false;
    c.wide = false;
    c.tab = 'role';
    var others = c.data.others || [];
    c.tabs = [
        { key: 'role', label: 'My Role Profile', short: 'Role Profile' },
        { key: 'current', label: 'My Current Competencies', short: 'Current' },
        { key: 'other', label: 'My Other Competencies', short: 'Other', count: others.length },
    ];
    c.select = function (key) { c.tab = key; c.expanded = false; };

    // One action per Element: In review (open application), Upgrade to the next PL, or Apply.
    // Upgrade pre-fills from the latest approved application (else the latest one) so the officer edits, not retypes.
    var MAX_LEVEL = 5;
    function actionFor(elementId, cur) {
        if (!c.data.producer || !elementId) return null;
        var a = (c.data.apps || {})[elementId] || {};
        if (a.latest && a.latest.open)
            return { kind: 'review', label: 'In review', title: a.latest.number + ' is being reviewed',
                url: '?id=standard_ticket&table=x_2317791_cms2_pl_application&sys_id=' + a.latest.id };
        var base = '?id=sc_cat_item&sys_id=' + c.data.producer + '&sysparm_element=' + elementId;
        if (cur) {
            if (cur.level >= MAX_LEVEL) return null;
            var prev = a.approved || a.any;
            return { kind: 'upgrade', label: 'Upgrade to PL' + (cur.level + 1), title: 'Apply for the next Proficiency Level',
                url: base + '&sysparm_app_type=upgrade' + (prev ? '&sysparm_previous=' + prev : '') };
        }
        return { kind: 'apply', label: 'Apply', title: 'Apply for a Proficiency Level', url: base + '&sysparm_app_type=new' };
    }
    if (c.data.detail) {
        (c.data.detail.essential || []).concat(c.data.detail.complementary || []).forEach(function (r) {
            r.act = actionFor(r.element && r.element.id, r.current);
        });
    }
    others.forEach(function (o) { o.act = actionFor(o.id, o.current); });
    // Arrow keys move between tabs (WAI-ARIA tabs pattern)
    c.onKey = function (e) {
        var keys = c.tabs.map(function (t) { return t.key; });
        var i = keys.indexOf(c.tab);
        if (e.key === 'ArrowRight') i = (i + 1) % keys.length;
        else if (e.key === 'ArrowLeft') i = (i - 1 + keys.length) % keys.length;
        else if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = keys.length - 1;
        else return;
        e.preventDefault();
        c.select(keys[i]);
        $timeout(function () { var b = $element[0].querySelector('#cmsrp-tab-' + keys[i]); if (b) b.focus(); });
    };
    c.visibleEssential = function () {
        var list = c.data.detail ? c.data.detail.essential : [];
        return c.expanded ? list : list.slice(0, c.data.maxItems);
    };
    c.hiddenCount = function () {
        var list = c.data.detail ? c.data.detail.essential : [];
        return Math.max(0, list.length - c.data.maxItems);
    };

    // Lay out by the width of the column the card sits in (side column vs main column),
    // not the window: the same card is used in narrow and wide portal columns.
    var WIDE_FROM = 560;
    function measure() {
        var w = $element[0].getBoundingClientRect().width;
        var wide = w >= WIDE_FROM;
        if (wide !== c.wide) $timeout(function () { c.wide = wide; });
    }
    $timeout(measure);
    if (window.ResizeObserver) {
        var ro = new ResizeObserver(measure);
        ro.observe($element[0]);
        $scope.$on('$destroy', function () { ro.disconnect(); });
    } else {
        angular.element(window).on('resize', measure);
        $scope.$on('$destroy', function () { angular.element(window).off('resize', measure); });
    }
};
