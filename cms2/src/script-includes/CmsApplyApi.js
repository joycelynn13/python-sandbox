/**
 * CmsApplyApi – support for the "Apply for Domain" record producer.
 * Client-callable (GlideAjax) for the form's catalog client scripts, and used server-side
 * by reference qualifiers and the producer scripts. Every lookup is limited to the logged-in officer.
 */
var CmsApplyApi = Class.create();
CmsApplyApi.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {
    APP: 'x_2317791_cms2_pl_application',

    // ---- GlideAjax entry points -------------------------------------------------
    ajaxCurrentLevel: function () {
        var lvl = this.currentLevel(this.getParameter('sysparm_element'));
        return JSON.stringify(lvl || {});
    },
    /** Everything the form needs to pre-fill a resubmission / upgrade, with display values. */
    ajaxPrefill: function () {
        var type = this.getParameter('sysparm_app_type') || 'resubmission';
        var p = this.prefill(this.getParameter('sysparm_previous'), type);
        if (!p) return '{}';
        var out = { type: type, statement: p.statement, evidence: { ids: [], names: [] } };
        out.previous = { value: p.previous, display: p.number };
        out.domain = this._ref('x_2317791_cms2_domain', p.domain);
        out.element = this._ref('x_2317791_cms2_element', p.element);
        out.target = this._ref('x_2317791_cms2_prof_level', p.target);
        var a = new GlideRecord('sys_attachment');
        a.addQuery('table_name', this.APP);
        a.addQuery('table_sys_id', p.previous);
        a.orderBy('file_name');
        a.query();
        while (a.next()) { out.evidence.ids.push(a.getUniqueValue()); out.evidence.names.push(a.getValue('file_name')); }
        return JSON.stringify(out);
    },
    _ref: function (table, id) {
        var g = new GlideRecord(table);
        return id && g.get(id) ? { value: id, display: g.getDisplayValue() } : { value: '', display: '' };
    },

    // ---- server API ---------------------------------------------------------------
    /** The officer's current PL for an Element, matched by Element code. */
    currentLevel: function (elementId) {
        if (!elementId) return null;
        var el = new GlideRecord('x_2317791_cms2_element');
        if (!el.get(elementId)) return null;
        var p = new GlideRecord('x_2317791_cms2_proficiency');
        p.addQuery('user', gs.getUserName());
        p.addQuery('element_code', el.getValue('code'));
        p.addActiveQuery();
        p.orderByDesc('current_level.level');
        p.setLimit(1);
        p.query();
        if (!p.next()) return null;
        return { id: p.getValue('current_level'), code: p.current_level.code + '', level: parseInt(p.current_level.level, 10) };
    },

    /** Values carried over from one of the officer's own earlier applications. */
    prefill: function (previousId, type) {
        var prev = this._myApplication(previousId);
        if (!prev) return null;
        var target = prev.getValue('target_level');
        if (type === 'upgrade') {
            var next = new GlideRecord('x_2317791_cms2_prof_level');
            next.addQuery('level', parseInt(prev.target_level.level, 10) + 1);
            next.addActiveQuery();
            next.query();
            target = next.next() ? next.getUniqueValue() : '';
        }
        return {
            previous: prev.getUniqueValue(),
            number: prev.getValue('number'),
            domain: prev.getValue('domain'),
            element: prev.getValue('element'),
            target: target,
            statement: type === 'resubmission' ? prev.getValue('statement') : '',
        };
    },

    /** Reference qualifier for "PL applied for": only levels above the officer's current PL. */
    targetQualifier: function (elementId) {
        var lvl = this.currentLevel(elementId);
        return 'active=true^level>' + (lvl ? lvl.level : 0);
    },

    /** Reference qualifier for the "Evidence to reuse" list collector. */
    evidenceQualifier: function (previousId) {
        var prev = this._myApplication(previousId);
        return 'table_name=' + this.APP + '^table_sys_id=' + (prev ? prev.getUniqueValue() : 'none');
    },

    /** Copy the chosen attachments of an earlier application onto the new one. */
    copyEvidence: function (attachmentIds, previousId, target) {
        var prev = this._myApplication(previousId);
        if (!prev || !attachmentIds) return 0;
        var gsa = new GlideSysAttachment();
        var names = [];
        var a = new GlideRecord('sys_attachment');
        a.addQuery('sys_id', 'IN', attachmentIds);
        a.addQuery('table_name', this.APP);
        a.addQuery('table_sys_id', prev.getUniqueValue());
        a.query();
        while (a.next()) {
            gsa.writeContentStream(target, a.getValue('file_name'), a.getValue('content_type'), gsa.getContentStream(a.getUniqueValue()));
            names.push(a.getValue('file_name'));
        }
        if (names.length) {
            target.comments = names.length + ' attachment' + (names.length > 1 ? 's' : '') + ' copied from ' + prev.getValue('number') + ': ' + names.join(', ');
            target.update();
        }
        return names.length;
    },

    _myApplication: function (id) {
        if (!id) return null;
        var g = new GlideRecord(this.APP);
        if (!g.get(id) || g.getValue('applicant') !== gs.getUserID()) return null;
        return g;
    },

    type: 'CmsApplyApi'
});
