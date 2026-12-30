import { route } from '../server/http.js';
import { exportCompanies } from '../server/service.js';

// GET /api/export?q=&state=&status=&sort=  →  every matching company as CSV
export default route((request) => ({
  headers: {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="company-search-results.csv"',
  },
  body: exportCompanies(request),
}));
