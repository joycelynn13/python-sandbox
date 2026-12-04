import '@servicenow/sdk/global'
import { SPWidget } from '@servicenow/sdk/core'
import { cmsUser } from '../../security/roles.now'

// Employee-facing widgets. Server scripts call the CmsCatalogApi bridge only;
// data access is ACL-enforced (GlideRecordSecure) inside src/server/cms-catalog.ts.

export const navWidget = SPWidget({
    $id: Now.ID['spw_nav'],
    id: 'x_2317791_cms2_nav',
    name: 'CMS 2.0 – Navigation',
    htmlTemplate: Now.include('./widgets/nav/template.html'),
    clientScript: Now.include('./widgets/nav/client.js'),
    customCss: Now.include('./widgets/nav/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

// CMS home page: the viewer's competency profile (role readiness, gaps, everything attained).
export const myProfileWidget = SPWidget({
    $id: Now.ID['spw_my_profile'],
    id: 'x_2317791_cms2_my_profile',
    name: 'CMS 2.0 – My Competency Profile',
    htmlTemplate: Now.include('./widgets/my-profile/template.html'),
    serverScript: Now.include('./widgets/my-profile/server.js'),
    clientScript: Now.include('./widgets/my-profile/client.js'),
    customCss: Now.include('./widgets/my-profile/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

export const rpBrowseWidget = SPWidget({
    $id: Now.ID['spw_rp_browse'],
    id: 'x_2317791_cms2_rp_browse',
    name: 'CMS 2.0 – Browse Role Profiles',
    htmlTemplate: Now.include('./widgets/rp-browse/template.html'),
    serverScript: Now.include('./widgets/rp-browse/server.js'),
    clientScript: Now.include('./widgets/rp-browse/client.js'),
    customCss: Now.include('./widgets/rp-browse/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

export const rpDetailWidget = SPWidget({
    $id: Now.ID['spw_rp_detail'],
    id: 'x_2317791_cms2_rp_detail',
    name: 'CMS 2.0 – Role Profile Detail',
    htmlTemplate: Now.include('./widgets/rp-detail/template.html'),
    serverScript: Now.include('./widgets/rp-detail/server.js'),
    clientScript: Now.include('./widgets/rp-detail/client.js'),
    customCss: Now.include('./widgets/rp-detail/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

export const libraryWidget = SPWidget({
    $id: Now.ID['spw_library'],
    id: 'x_2317791_cms2_library',
    name: 'CMS 2.0 – Competency Library',
    optionSchema: [
        {
            name: 'embedded',
            label: 'Embedded in another page',
            type: 'boolean',
            section: 'Presentation',
            defaultValue: 'false',
        },
    ],
    htmlTemplate: Now.include('./widgets/library/template.html'),
    serverScript: Now.include('./widgets/library/server.js'),
    clientScript: Now.include('./widgets/library/client.js'),
    customCss: Now.include('./widgets/library/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

export const elementDetailWidget = SPWidget({
    $id: Now.ID['spw_element_detail'],
    id: 'x_2317791_cms2_element_detail',
    name: 'CMS 2.0 – Element Detail',
    htmlTemplate: Now.include('./widgets/element-detail/template.html'),
    serverScript: Now.include('./widgets/element-detail/server.js'),
    clientScript: Now.include('./widgets/element-detail/client.js'),
    customCss: Now.include('./widgets/element-detail/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
})

// Reusable card: CMS landing page and other portals (e.g. Xponent Hub home, placed by its owners).
export const myRoleProfileCardWidget = SPWidget({
    $id: Now.ID['spw_my_rp_card'],
    id: 'x_2317791_cms2_my_rp_card',
    name: 'CMS 2.0 – My Role Profile card',
    htmlTemplate: Now.include('./widgets/my-rp-card/template.html'),
    serverScript: Now.include('./widgets/my-rp-card/server.js'),
    clientScript: Now.include('./widgets/my-rp-card/client.js'),
    customCss: Now.include('./widgets/my-rp-card/styles.scss'),
    roles: [cmsUser],
    hasPreview: false,
    optionSchema: [
        { name: 'max_items', label: 'Essential Elements shown before "Show more"', type: 'integer', section: 'Presentation', defaultValue: 5 },
        { name: 'hide_when_empty', label: 'Hide when the user has no Role Profile', type: 'boolean', section: 'Behavior', defaultValue: 'false' },
    ],
})
