(function () {
    // CMS home page: the viewer's competency profile. All logic lives in src/server/cms-catalog.ts.
    var api = new x_2317791_cms2.CmsCatalogApi();
    var p = api.getMyProfile();
    data.viewer = p.viewer;
    data.my = p.my;
    data.detail = p.detail;
    data.readiness = p.readiness;
    data.others = p.others;
    data.applyUrl = p.applyUrl;
})();
