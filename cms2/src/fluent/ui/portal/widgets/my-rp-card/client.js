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
