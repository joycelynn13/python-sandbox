import '@servicenow/sdk/global'
import {
    CatalogItemRecordProducer,
    CatalogClientScript,
    CatalogUiPolicy,
    ReferenceVariable,
    ListCollectorVariable,
    SelectBoxVariable,
    SingleLineTextVariable,
    MultiLineTextVariable,
    RichTextLabelVariable,
    BusinessRule,
    Record,
} from '@servicenow/sdk/core'

/*
 * "Apply for Domain" – standard Record Producer on the Service Catalog that creates a
 * PL Application (task). Resubmission and upgrade reuse the same producer: the link
 * carries sysparm_previous + sysparm_app_type, and an onLoad catalog client script pre-fills
 * the form through GlideAjax (variable defaults cannot read URL parameters in Service Portal).
 * Everything here is standard platform configuration (no custom portal widget).
 */

const API = 'new x_2317791_cms2.CmsApplyApi()'

export const applyForDomain = CatalogItemRecordProducer({
    $id: Now.ID['rp_apply_for_domain'],
    name: 'Apply for Domain',
    shortDescription: 'Apply to be assessed at a Proficiency Level for an Element.',
    description:
        '<p>Apply to be assessed at a Proficiency Level (PL) for one Element in a Domain. Your Reporting Officer, a Domain SME and the Domain Owner review the application.</p><p>If an application is rejected you can resubmit it, reusing evidence you already uploaded.</p>',
    table: 'x_2317791_cms2_pl_application',
    catalogs: ['e0d08b13c3330100c8b837659bba8fb4'],
    redirectUrl: 'generatedRecord',
    hideSaveAsDraft: true,
    variables: {
        intro: RichTextLabelVariable({
            order: 10,
            richText:
                '<p>Choose the Element and the PL you are applying for, explain how your evidence meets the PL descriptor, and attach your evidence with the paperclip.</p>',
        }),
        application_type: SelectBoxVariable({
            question: 'Application type',
            order: 100,
            readOnly: true,
            includeNone: false,
            choices: {
                new: { label: 'New', sequence: 10 },
                resubmission: { label: 'Resubmission', sequence: 20 },
                upgrade: { label: 'Upgrade', sequence: 30 },
            },
            defaultValue: 'new',
            mapToField: true,
            field: 'application_type',
            width: 50,
        }),
        previous_application: ReferenceVariable({
            question: 'Previous application',
            order: 200,
            referenceTable: 'x_2317791_cms2_pl_application',
            useReferenceQualifier: 'advanced',
            referenceQual: "javascript:'applicant=' + gs.getUserID()",
            mapToField: true,
            field: 'previous_application',
            width: 50,
        }),
        domain: ReferenceVariable({
            question: 'Domain',
            order: 300,
            mandatory: true,
            referenceTable: 'x_2317791_cms2_domain',
            useReferenceQualifier: 'simple',
            referenceQualCondition: 'status=published^active=true^EQ',
            mapToField: true,
            field: 'domain',
            width: 50,
        }),
        element: ReferenceVariable({
            question: 'Element',
            order: 400,
            mandatory: true,
            referenceTable: 'x_2317791_cms2_element',
            useReferenceQualifier: 'advanced',
            referenceQual: "javascript:'domain=' + current.variables.domain + '^status=published^active=true'",
            attributes: 'ref_qual_elements=domain',
            mapToField: true,
            field: 'element',
            width: 50,
        }),
        current_level: SingleLineTextVariable({
            question: 'Your current PL',
            order: 500,
            readOnly: true,
            helpText: 'From your competency record. Filled in when you choose an Element.',
            width: 50,
        }),
        target_level: ReferenceVariable({
            question: 'PL applying for',
            order: 600,
            mandatory: true,
            referenceTable: 'x_2317791_cms2_prof_level',
            useReferenceQualifier: 'advanced',
            referenceQual: `javascript:${API}.targetQualifier(current.variables.element)`,
            attributes: 'ref_qual_elements=element',
            helpText: 'Only levels above your current PL are listed.',
            mapToField: true,
            field: 'target_level',
            width: 50,
        }),
        statement: MultiLineTextVariable({
            question: 'How your evidence meets the PL',
            order: 700,
            mandatory: true,
            mapToField: true,
            field: 'statement',
        }),
        evidence_reuse: ListCollectorVariable({
            question: 'Evidence to reuse from the previous application',
            order: 800,
            listTable: 'sys_attachment',
            referenceQual: `javascript:${API}.evidenceQualifier(current.variables.previous_application)`,
            attributes: 'ref_qual_elements=previous_application,glide_list',
            helpText: 'All files from the previous application are selected. Remove any you do not want copied. New files are optional.',
        }),
    },
    script: `(function () {
    var api = ${API};
    current.applicant = gs.getUserID();
    current.opened_by = gs.getUserID();
    current.caller_id = gs.getUserID();
    var lvl = api.currentLevel(producer.element + '');
    if (lvl) current.current_level = lvl.id;
    var type = current.getValue('application_type') || 'new';
    current.short_description = current.element.getDisplayValue() + ' – ' + current.target_level.code +
        (type === 'new' ? '' : ' (' + current.application_type.getDisplayValue() + ')');
    current.description = producer.statement + '';
})();`,
    postInsertScript: `(function () {
    ${API}.copyEvidence(producer.evidence_reuse + '', producer.previous_application + '', current);
})();`,
})

// Current PL shown as soon as an Element is chosen (also on load for a pre-filled resubmission).
CatalogClientScript({
    $id: Now.ID['ccs_apply_current_level'],
    name: 'Apply for Domain – show current PL',
    catalogItem: applyForDomain,
    type: 'onChange',
    variableName: 'element',
    uiType: 'all',
    script: `function onChange(control, oldValue, newValue, isLoading) {
    if (!newValue) { g_form.setValue('current_level', ''); return; }
    var ga = new GlideAjax('x_2317791_cms2.CmsApplyApi');
    ga.addParam('sysparm_name', 'ajaxCurrentLevel');
    ga.addParam('sysparm_element', newValue);
    ga.getXMLAnswer(function (answer) {
        var lvl = JSON.parse(answer || '{}');
        g_form.setValue('current_level', lvl.code || 'None recorded');
    });
}`,
})

// Resubmit / upgrade links: ?sysparm_previous=<APP sys_id> and/or ?sysparm_element=<Element sys_id>, plus sysparm_app_type
CatalogClientScript({
    $id: Now.ID['ccs_apply_prefill'],
    name: 'Apply for Domain – pre-fill from previous application',
    catalogItem: applyForDomain,
    type: 'onLoad',
    uiType: 'all',
    isolateScript: false,
    script: `function onLoad() {
    var search = (top && top.location ? top.location.search : window.location.search) || '';
    var params = {};
    search.replace(/^\\?/, '').split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i > 0) params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
    });
    var previous = params.sysparm_previous, element = params.sysparm_element;
    if (!previous && !element) return;
    var ga = new GlideAjax('x_2317791_cms2.CmsApplyApi');
    ga.addParam('sysparm_name', 'ajaxPrefill');
    ga.addParam('sysparm_previous', previous || '');
    ga.addParam('sysparm_element', element || '');
    ga.addParam('sysparm_app_type', params.sysparm_app_type || 'resubmission');
    ga.getXMLAnswer(function (answer) {
        var p = JSON.parse(answer || '{}');
        if (!p.element || !p.element.value) { g_form.addErrorMessage('The application details could not be found.'); return; }
        g_form.setValue('application_type', p.type);
        g_form.setValue('domain', p.domain.value, p.domain.display);
        g_form.setValue('element', p.element.value, p.element.display);
        // lock after the values are in: an empty mandatory field cannot be made read-only
        g_form.setReadOnly('domain', true);
        g_form.setReadOnly('element', true);
        if (p.previous.value) g_form.setValue('previous_application', p.previous.value, p.previous.display);
        if (p.target.value) g_form.setValue('target_level', p.target.value, p.target.display);
        if (p.statement) g_form.setValue('statement', p.statement);
        if (p.evidence.ids.length) g_form.setValue('evidence_reuse', p.evidence.ids.join(','), p.evidence.names.join(','));
    });
}`,
})

// New application: no previous application, nothing to reuse.
CatalogUiPolicy({
    $id: Now.ID['cup_apply_new'],
    shortDescription: 'Apply for Domain – hide reuse fields on a new application',
    catalogItem: applyForDomain,
    catalogCondition: 'previous_applicationISEMPTY^EQ',
    onLoad: true,
    reverseIfFalse: true,
    actions: [
        { variableName: 'previous_application', visible: false },
        { variableName: 'evidence_reuse', visible: false },
    ],
})

// Resubmission / upgrade: Domain and Element come from the previous application.
CatalogUiPolicy({
    $id: Now.ID['cup_apply_prefilled'],
    shortDescription: 'Apply for Domain – lock Domain and Element when based on a previous application',
    catalogItem: applyForDomain,
    catalogCondition: 'previous_applicationISNOTEMPTY^EQ',
    onLoad: true,
    reverseIfFalse: true,
    actions: [
        { variableName: 'previous_application', readOnly: true },
        { variableName: 'domain', readOnly: true },
        { variableName: 'element', readOnly: true },
    ],
})

// ---------------------------------------------------------------- lifecycle on the application

// Server-side guard: the PL applied for must be above the PL at submission.
BusinessRule({
    $id: Now.ID['br_app_before_insert'],
    name: 'CMS2 – PL Application validate target level',
    table: 'x_2317791_cms2_pl_application',
    when: 'before',
    action: ['insert'],
    order: 100,
    active: true,
    script: `(function executeRule(current, previous) {
    var cur = current.current_level.nil() ? 0 : parseInt(current.current_level.level, 10);
    if (parseInt(current.target_level.level, 10) <= cur) {
        gs.addErrorMessage('The PL you apply for must be higher than your current PL (' + current.current_level.code + ').');
        current.setAbortAction(true);
    }
})(current, previous);`,
})

// Outcome: close the task and tell the officer what they can do next, with a standard link.
BusinessRule({
    $id: Now.ID['br_app_outcome'],
    name: 'CMS2 – PL Application outcome',
    table: 'x_2317791_cms2_pl_application',
    when: 'before',
    action: ['update'],
    order: 100,
    active: true,
    condition: "current.status.changesTo('approved') || current.status.changesTo('rejected')",
    script: `(function executeRule(current, previous) {
    var rp = new GlideRecord('sc_cat_item_producer');
    rp.get('name', 'Apply for Domain');
    var base = '/esc?id=sc_cat_item&sys_id=' + rp.getUniqueValue() + '&sysparm_previous=' + current.getUniqueValue();
    if (current.getValue('status') == 'rejected') {
        current.state = 4; // Closed Incomplete
        current.comments = '[code]<p>Your application was not approved. You can resubmit it and reuse the evidence you already uploaded.</p>' +
            '<p><a href="' + base + '&sysparm_app_type=resubmission">Resubmit application</a></p>[/code]';
    } else {
        current.state = 3; // Closed Complete
        current.comments = '[code]<p>Your application was approved. Your competency record now shows ' + current.target_level.code + '.</p>' +
            '<p><a href="' + base + '&sysparm_app_type=upgrade">Apply for the next PL</a></p>[/code]';
    }
    current.active = false;
})(current, previous);`,
})

// ---------------------------------------------------------------- Employee Center: My Requests + ticket page

Record({
    $id: Now.ID['rf_pl_application'],
    table: 'request_filter',
    data: {
        title: 'PL Applications',
        table: 'x_2317791_cms2_pl_application',
        filter: 'applicantDYNAMIC90d1921e5f510100a9ad2572f2b477fe^EQ',
        applies_to: '10',
        portal_page: 'c729488287310010e0ef0cf888cb0ba8',
        primary_display: 'short_description',
        secondary_display: 'number',
        active: true,
    },
})

export const ticketConfig = Record({
    $id: Now.ID['tc_pl_application'],
    table: 'ticket_configuration',
    data: {
        table: 'x_2317791_cms2_pl_application',
        info_fields: 'application_type,previous_application,element,current_level,target_level,status',
        state_field: 'status',
        active: true,
    },
})

Record({
    $id: Now.ID['ttc_pl_application_activity'],
    table: 'ticket_tab_configuration',
    data: { parent: ticketConfig, table: 'x_2317791_cms2_pl_application', tab_name: 'Activity', type: 'activity', order: 10 },
})

Record({
    $id: Now.ID['ttc_pl_application_attachments'],
    table: 'ticket_tab_configuration',
    data: { parent: ticketConfig, table: 'x_2317791_cms2_pl_application', tab_name: 'Attachments', type: 'attachments', order: 20 },
})
