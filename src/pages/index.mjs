// Every page the site serves, by address. Blog articles are served separately (see blog-posts.mjs).
// When you add a page file, add it here too.
import p_404 from './404.mjs';
import p_ambassadors from './ambassadors.mjs';
import p_attorneys from './attorneys.mjs';
import p_blog from './blog.mjs';
import p_business_owners from './business-owners.mjs';
import p_careers from './careers.mjs';
import p_client_portals from './client-portals.mjs';
import p_contact from './contact.mjs';
import p_crypto_portfolios from './crypto-portfolios.mjs';
import p_disclosure from './disclosure.mjs';
import p_executives from './executives.mjs';
import p_faith_based_investing from './faith-based-investing.mjs';
import p_faqs from './faqs.mjs';
import p_financial_plans from './financial-plans.mjs';
import p_greg_kite from './greg-kite.mjs';
import p_home from './home.mjs';
import p_important_notice from './important-notice.mjs';
import p_orlando_private_wealth from './orlando-private-wealth.mjs';
import p_our_firm from './our-firm.mjs';
import p_physicians from './physicians.mjs';
import p_planning_process from './planning-process.mjs';
import p_polley_family_office from './polley-family-office.mjs';
import p_portfolio_management from './portfolio-management.mjs';
import p_private_banking from './private-banking.mjs';
import p_private_client from './private-client.mjs';
import p_professional_athletes from './professional-athletes.mjs';
import p_robo_portfolios from './robo-portfolios.mjs';
import p_sean_polley from './sean-polley.mjs';
import p_seminars_on_call from './seminars-on-call.mjs';
import p_workplace_accounts from './workplace-accounts.mjs';

export const PAGES = {
  '404': p_404,
  'ambassadors': p_ambassadors,
  'attorneys': p_attorneys,
  'blog': p_blog,
  'business-owners': p_business_owners,
  'careers': p_careers,
  'client-portals': p_client_portals,
  'contact': p_contact,
  'crypto-portfolios': p_crypto_portfolios,
  'disclosure': p_disclosure,
  'executives': p_executives,
  'faith-based-investing': p_faith_based_investing,
  'faqs': p_faqs,
  'financial-plans': p_financial_plans,
  'greg-kite': p_greg_kite,
  '': p_home,
  'important-notice': p_important_notice,
  'orlando-private-wealth': p_orlando_private_wealth,
  'our-firm': p_our_firm,
  'physicians': p_physicians,
  'planning-process': p_planning_process,
  'polley-family-office': p_polley_family_office,
  'portfolio-management': p_portfolio_management,
  'private-banking': p_private_banking,
  'private-client': p_private_client,
  'professional-athletes': p_professional_athletes,
  'robo-portfolios': p_robo_portfolios,
  'sean-polley': p_sean_polley,
  'seminars-on-call': p_seminars_on_call,
  'workplace-accounts': p_workplace_accounts,
};
