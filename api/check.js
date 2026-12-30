import { postRoute } from '../server/http.js';
import { checkCompanies } from '../server/service.js';

// POST /api/check  {"entries": ["name or number", …]}
export default postRoute(({ entries }) => checkCompanies(entries));
