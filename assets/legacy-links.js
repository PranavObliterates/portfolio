// Preserve old portfolio bookmarks after migration to real pages.
const legacyRoutes = new Set(['about','experience','projects','skills','credentials','contact']);
const legacyRoute = location.hash.slice(1);
if (location.pathname === '/' && legacyRoutes.has(legacyRoute)) location.replace('/' + legacyRoute + location.search);
