(function () {
    // Reusable "My Role Profile" card: CMS landing page, Xponent Hub home, or any portal page.
    var api = new x_2317791_cms2.CmsCatalogApi();
    data.maxItems = parseInt(options.max_items, 10) || 5;
    data.hideWhenEmpty = options.hide_when_empty === true || options.hide_when_empty === 'true';
    data.my = api.getMyRoleProfile(gs.getUserName());
    data.detail = data.my && !data.my.missing ? api.getRoleProfile(data.my.id) : null;
    data.others = data.detail ? api.getMyOtherCompetencies() : [];

    // Apply / Upgrade actions: the Apply for Domain producer and the officer's latest application per Element
    var rp = new GlideRecord('sc_cat_item_producer');
    data.producer = rp.get('name', 'Apply for Domain') && rp.active ? rp.getUniqueValue() : '';
    data.apps = {};
    if (data.producer) {
        var app = new GlideRecordSecure('x_2317791_cms2_pl_application');
        app.addQuery('applicant', gs.getUserID());
        app.orderByDesc('sys_created_on');
        app.query();
        while (app.next()) {
            var el = app.getValue('element');
            var a = data.apps[el] || (data.apps[el] = {});
            if (!a.latest) a.latest = { id: app.getUniqueValue(), number: app.getValue('number'), open: app.active == true };
            if (!a.approved && app.getValue('status') == 'approved') a.approved = app.getUniqueValue();
            if (!a.any) a.any = app.getUniqueValue();
        }
    }
})();
