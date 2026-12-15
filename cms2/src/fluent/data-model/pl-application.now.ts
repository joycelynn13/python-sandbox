import '@servicenow/sdk/global'
import { Table, ReferenceColumn, ChoiceColumn, MultiLineTextColumn } from '@servicenow/sdk/core'

/*
 * PL Application – the transaction an officer submits to be assessed at a PL for one Element.
 * Extends Task so it gets the standard number, state, activity stream, attachments, approvals
 * and appears in Employee Center "My Requests" through a standard My Requests Filter.
 * The outcome of an approved application is written to the officer's competency record
 * (prototype: Employee Proficiency); a rejected application changes nothing there.
 */
export const x_2317791_cms2_pl_application = Table({
    name: 'x_2317791_cms2_pl_application',
    label: 'PL Application',
    extends: 'task',
    display: 'number',
    audit: true,
    accessibleFrom: 'public',
    allowWebServiceAccess: true,
    actions: { read: true, create: true, update: true, delete: false },
    autoNumber: { prefix: 'APP', number: 1000, numberOfDigits: 7 },
    schema: {
        applicant: ReferenceColumn({ label: 'Applicant', referenceTable: 'sys_user', mandatory: true }),
        application_type: ChoiceColumn({
            label: 'Application Type',
            mandatory: true,
            default: 'new',
            dropdown: 'dropdown_without_none',
            choices: {
                new: { label: 'New', sequence: 10 },
                resubmission: { label: 'Resubmission', sequence: 20 },
                upgrade: { label: 'Upgrade', sequence: 30 },
            },
        }),
        previous_application: ReferenceColumn({
            label: 'Previous Application',
            referenceTable: 'x_2317791_cms2_pl_application',
        }),
        domain: ReferenceColumn({ label: 'Domain', referenceTable: 'x_2317791_cms2_domain', mandatory: true }),
        element: ReferenceColumn({ label: 'Element', referenceTable: 'x_2317791_cms2_element', mandatory: true }),
        current_level: ReferenceColumn({
            label: 'PL at Submission',
            referenceTable: 'x_2317791_cms2_prof_level',
            readOnly: true,
        }),
        target_level: ReferenceColumn({
            label: 'PL Applied For',
            referenceTable: 'x_2317791_cms2_prof_level',
            mandatory: true,
        }),
        statement: MultiLineTextColumn({ label: 'How the Evidence Meets the PL', maxLength: 4000, mandatory: true }),
        status: ChoiceColumn({
            label: 'Application Status',
            mandatory: true,
            default: 'ro_review',
            dropdown: 'dropdown_without_none',
            choices: {
                ro_review: { label: 'Awaiting Reporting Officer', sequence: 10 },
                sme_review: { label: 'Awaiting SME Assessment', sequence: 20 },
                do_review: { label: 'Awaiting Domain Owner', sequence: 30 },
                approved: { label: 'Approved', sequence: 40 },
                rejected: { label: 'Rejected', sequence: 50 },
                withdrawn: { label: 'Withdrawn', sequence: 60 },
            },
        }),
    },
    index: [{ name: 'cms2_app_applicant', unique: false, element: ['applicant', 'element'] }],
})
