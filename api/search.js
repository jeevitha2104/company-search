import { route } from '../server/http.js';
import { searchCompanies } from '../server/service.js';

// GET /api/search?q=&state=&status=&sort=&limit=
export default route((request) => ({
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(searchCompanies(request)),
}));
