(function () {
    // The My Role Profile card is its own widget so other portals (e.g. Xponent Hub) can reuse it.
    data.card = $sp.getWidget('x_2317791_cms2_my_rp_card', { max_items: 10 });

    // Apply for Domain: link to the standard Record Producer, plus the officer's latest application.
    var rp = new GlideRecord('sc_cat_item_producer');
    data.producer = rp.get('name', 'Apply for Domain') ? rp.getUniqueValue() : '';
    var app = new GlideRecordSecure('x_2317791_cms2_pl_application');
    app.addQuery('applicant', gs.getUserID());
    app.orderByDesc('sys_created_on');
    app.setLimit(1);
    app.query();
    if (app.next()) {
        var status = app.getValue('status');
        var base = '?id=sc_cat_item&sys_id=' + data.producer + '&sysparm_previous=' + app.getUniqueValue();
        data.latest = {
            sys_id: app.getUniqueValue(),
            number: app.getValue('number'),
            short_description: app.getValue('short_description'),
            status: status,
            status_label: app.status.getDisplayValue(),
            next_url: status == 'rejected' ? base + '&sysparm_app_type=resubmission' : status == 'approved' ? base + '&sysparm_app_type=upgrade' : '',
            next_label: status == 'rejected' ? 'Resubmit application' : 'Apply for the next PL',
        };
    }
})();
